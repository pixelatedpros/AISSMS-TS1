import axios from 'axios';
import * as cheerio from 'cheerio';
import { chromium } from 'playwright';
import * as pdf from 'pdf-parse';
import { extractAccidentDetails } from './extractor';
import { extractWithAI, extractMissingAttribute } from './ai';
import { normalizeAccidentData, isDuplicate } from './cleaner';
import Accident from '@/models/Accident';
import ScrapeLog from '@/models/ScrapeLog';
import Campaign from '@/models/Campaign';
import dbConnect from '../db/mongodb';

async function fetchHighFidelity(url: string) {
    if (url.toLowerCase().endsWith('.pdf')) {
        try {
            const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
            const pdfReader = (pdf as any).default || pdf;
            const data = await pdfReader(res.data);
            return data.text;
        } catch (e) {
            console.error(`PDF extraction failed for ${url}`, e);
            return '';
        }
    }

    let browser = null;
    try {
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext();
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
        const content = await page.evaluate(() => document.body.innerText);
        return content;
    } catch (e: any) {
        console.error(`Playwright fetch failed for ${url}:`, e.message);
        return '';
    } finally {
        if (browser) {
            try { await browser.close(); } catch (closeErr) { }
        }
    }
}

export async function runScraper(campaignId: string, locationName: string) {
    try {
        await dbConnect();
    } catch (dbErr: any) {
        console.error('Scraper failed to connect to DB', dbErr);
        return;
    }

    const log = async (message: string, status: 'info' | 'success' | 'warning' | 'error' = 'info') => {
        console.log(`[Agent] ${message}`);
        try {
            await ScrapeLog.create({ campaignId, step: 'scraping', status, message });
        } catch (e) {
            console.error('Failed to save log to DB', e);
        }
    };

    try {
        await log(`Phase 1: Accumulating Evidence Bank for: ${locationName}`, 'info');
        await Campaign.findByIdAndUpdate(campaignId, { status: 'scraping' });

        async function getLinks(query: string, useLite: boolean = false) {
            const serperKey = process.env.SERPER_API_KEY;
            if (serperKey) {
                try {
                    const res = await axios.post('https://google.serper.dev/search', {
                        q: query, num: 20, type: 'news' // 20 per query is enough for bulk
                    }, {
                        headers: { 'X-API-KEY': serperKey, 'Content-Type': 'application/json' }, timeout: 15000
                    });
                    const rawResults = res.data.news || res.data.organic || [];
                    return rawResults.map((item: any) => ({ title: item.title, url: item.link || item.url })).filter((item: any) => item.url);
                } catch (e: any) { }
            }

            // DuckDuckGo fallback
            try {
                const baseUrl = useLite ? 'https://duckduckgo.com/lite/' : 'https://duckduckgo.com/html/';
                const searchUrl = `${baseUrl}?q=${encodeURIComponent(query)}`;
                const res = await axios.get(searchUrl, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 8000 });
                const $ = cheerio.load(res.data);
                const foundLinks: { title: string, url: string }[] = [];
                const selector = useLite ? '.result-link' : '.result__a';
                $(selector).each((i, el) => {
                    const url = $(el).attr('href') || '';
                    if (url && !url.includes('duckduckgo.com')) {
                        foundLinks.push({ title: $(el).text().trim(), url });
                    }
                });
                return foundLinks;
            } catch (e) { return []; }
        }

        const currentYear = new Date().getFullYear();
        const yearsToScrape = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4];

        let totalSavedCount = 0;
        const processedUrls = new Set<string>();

        const existingAccidents = await Accident.find({ campaignId }, 'title');
        const existingTitles = existingAccidents.map(a => a.title);

        await log(`Phase 1: Agent 1 (Scraper) commencing historical 5-year cycle...`, 'info');

        for (const year of yearsToScrape) {
            await log(`Gathering sources for year ${year}...`, 'info');
            const queries = [
                `${locationName} accident ${year}`,
                `${locationName} road crash ${year}`,
                `site:gov.in ${locationName} accident ${year}`
            ];

            let yearLinks: { title: string, url: string }[] = [];
            for (const query of queries) {
                yearLinks.push(...(await getLinks(query, false)));
            }

            // Remove duplicates within the year
            const yearUniqueMap = new Map<string, { title: string, url: string }>();
            yearLinks.forEach(l => {
                if (l.url && !processedUrls.has(l.url)) {
                    yearUniqueMap.set(l.url, l);
                }
            });

            const uniqueYearLinks = Array.from(yearUniqueMap.values());
            await log(`Discovered ${uniqueYearLinks.length} primary sources for year ${year}. Commencing Agent 2 extraction...`, 'info');

            let yearSavedCount = 0;

            for (const link of uniqueYearLinks) {
                if (yearSavedCount >= 10) {
                    await log(`Reached target of 10 highly-detailed records for the year ${year}. Proceeding to the next year.`, 'success');
                    break; // Stop parsing links for this year
                }

                processedUrls.add(link.url);

                try {
                    await log(`Agent 1 scraping intelligence: ${new URL(link.url).hostname}`, 'info');
                    let content = '';

                    if (link.url.toLowerCase().includes('.gov') || link.url.toLowerCase().endsWith('.pdf')) {
                        content = await fetchHighFidelity(link.url);
                    } else {
                        const articleRes = await axios.get(link.url, { timeout: 8000, headers: { 'User-Agent': 'Mozilla/5.0' } }).catch(() => null);
                        if (articleRes && articleRes.data) {
                            const $article = cheerio.load(articleRes.data);
                            $article('script, style, nav, footer, header').remove();
                            content = $article('body').text().replace(/\s+/g, ' ').trim().substring(0, 5000);
                        }
                    }

                    if (!content || content.length < 50) continue;

                    await log(`Agent 2 (Cleaner) analyzing text for attributes...`, 'info');
                    let extracted = await extractWithAI(content);

                    if (!extracted) {
                        await log(`Agent 2 AI extraction failed. Engaging Rule-Based Engine...`, 'warning');
                        extracted = Object.assign({
                            summary: link.title,
                            Incident_Date: new Date().toISOString(),
                            Accident_Severity: 'Unknown',
                            Weather_Conditions: 'Unknown'
                        } as any, extractAccidentDetails(content));
                    }

                    // Check for duplicate BEFORE deep targeted scraping
                    if (isDuplicate(extracted!.summary, existingTitles)) {
                        await log(`Agent 2 dropped record: Duplicate incident detected.`, 'warning');
                        continue;
                    }

                    // Agent 3 Gap Analysis & Targeted Rescrape (Limit to High-Value Core Fields to save RPM)
                    const missingAttributes: string[] = [];
                    if (extracted!.Accident_Severity === 'Unknown') missingAttributes.push('Accident_Severity');
                    if (extracted!.Weather_Conditions === 'Unknown') missingAttributes.push('Weather_Conditions');
                    if (extracted!.Number_of_Casualties === 0) missingAttributes.push('Number_of_Casualties');

                    if (missingAttributes.length > 0) {
                        await log(`Agent 3 (Targeted Rescraper) activated. Missing: ${missingAttributes.join(', ')}`, 'warning');

                        for (const attr of missingAttributes) {
                            const query = `${locationName} ${extracted!.summary} accident ${attr.replace(/([A-Z]|_)/g, ' $1').toLowerCase().trim()}`;
                            await log(`Agent 3 searching specifically for ${attr}...`, 'info');
                            const attrLinks = await getLinks(query, true); // lite search

                            let found = false;
                            const maxTries = Math.min(3, attrLinks.length);

                            for (let attempt = 0; attempt < maxTries; attempt++) {
                                const attrContent = await fetchHighFidelity(attrLinks[attempt].url);
                                if (!attrContent || attrContent.length < 50) continue;

                                const foundValue = await extractMissingAttribute(attr, attrContent);
                                if (foundValue !== 'Unknown') {
                                    await log(`Agent 3 successfully rescued missing attribute [${attr}] on try ${attempt + 1}: ${foundValue} 🎯`, 'success');
                                    (extracted as any)![attr] = foundValue;
                                    found = true;
                                    break;
                                }
                            }

                            if (!found) {
                                await log(`Agent 3 could not find attribute [${attr}] after 3 targeted attempts. Halting search for this attribute.`, 'warning');
                            }
                        }
                    }

                    await log(`Agent 2 saving finalized record...`, 'success');

                    const cleaned = normalizeAccidentData({
                        ...extracted,
                        title: extracted!.summary,
                        description: `Date: ${extracted!.Incident_Date}. ${extracted!.summary}`,
                        source: "Agentic-Multi-Turn-Pipeline",
                        date: new Date(),
                        campaignId,
                        rawText: JSON.stringify(extracted)
                    });

                    await Accident.create(cleaned);
                    existingTitles.push(cleaned.title);
                    yearSavedCount++;
                    totalSavedCount++;
                    await Campaign.findByIdAndUpdate(campaignId, { $inc: { accidentCount: 1 } });

                    await log(`Pacing extraction... waiting 3 seconds before next report.`, 'info');
                    await new Promise(r => setTimeout(r, 3000));

                } catch (err: any) {
                    await log(`Persistence bypass for source ${new URL(link.url).hostname}.`, 'warning');
                }
            } // end loop over links for this year
        } // end loop over years

        await log(`Mission Accomplished: ${totalSavedCount} hyper-accurate records saved via Agentic Workflow.`, 'success');
        await Campaign.findByIdAndUpdate(campaignId, { status: 'completed' });

    } catch (error: any) {
        await log(`System error in agentic scraper: ${error.message}`, 'error');
        console.error(error);
        await Campaign.findByIdAndUpdate(campaignId, { status: 'completed' });
    }
}
