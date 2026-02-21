import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

export interface ExtractedAccident {
    summary: string;
    longitude: string;
    latitude: string;
    Police_Force: string;
    Accident_Severity: string;
    Number_of_Vehicles: number;
    Number_of_Casualties: number;
    Day_of_Week: string;
    Time: string;
    Local_Authority_District: string;
    Local_Authority_Highway: string;
    First_Road_Class: string;
    First_Road_Number: string;
    Road_Type: string;
    Speed_limit: string;
    Junction_Detail: string;
    Junction_Control: string;
    Second_Road_Class: string;
    Second_Road_Number: string;
    Pedestrian_Crossing_Human_Control: string;
    Pedestrian_Crossing_Physical_Facilities: string;
    Light_Conditions: string;
    Weather_Conditions: string;
    Road_Surface_Conditions: string;
    Special_Conditions_at_Site: string;
    Carriageway_Hazards: string;
    Urban_or_Rural_Area: string;
    Did_Police_Officer_Attend_Scene_of_Accident: string;
    LSOA_of_Accident_Location: string;
    Incident_Date: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Agent 2: Clean data and extract initial attributes
export async function extractWithAI(text: string): Promise<ExtractedAccident | null> {
    const geminiKey = process.env.GEMINI_API_KEY;

    const prompt = `
    Analyze the following news report about a road accident and extract structured data matching the official 'AccidentsBig.csv' schema.
    Return ONLY a JSON object with the exact following fields (use 'Unknown' or 0 if a detail is not mentioned):
    {
      "summary": string (A one-sentence summary of the specific accident for deduplication),
      "longitude": string,
      "latitude": string,
      "Police_Force": string,
      "Accident_Severity": string (e.g., 'Fatal', 'Serious', 'Slight', 'Unknown'),
      "Number_of_Vehicles": number,
      "Number_of_Casualties": number,
      "Day_of_Week": string,
      "Time": string,
      "Local_Authority_District": string,
      "Local_Authority_Highway": string,
      "First_Road_Class": string,
      "First_Road_Number": string,
      "Road_Type": string,
      "Speed_limit": string,
      "Junction_Detail": string,
      "Junction_Control": string,
      "Second_Road_Class": string,
      "Second_Road_Number": string,
      "Pedestrian_Crossing_Human_Control": string,
      "Pedestrian_Crossing_Physical_Facilities": string,
      "Light_Conditions": string,
      "Weather_Conditions": string,
      "Road_Surface_Conditions": string,
      "Special_Conditions_at_Site": string,
      "Carriageway_Hazards": string,
      "Urban_or_Rural_Area": string,
      "Did_Police_Officer_Attend_Scene_of_Accident": string ('Yes', 'No', 'Unknown'),
      "LSOA_of_Accident_Location": string,
      "Incident_Date": string
    }

    Report Text:
    "${text.substring(0, 15000)}" 
    `;

    if (geminiKey) {
        const geminiModels = ["gemini-2.5-flash", "gemini-2.5-pro"];
        for (const modelName of geminiModels) {
            let attempt = 0;
            let currentDelay = 15000; // start with 15s backoff
            const maxRetries = 3;

            while (attempt < maxRetries) {
                try {
                    console.log(`[Agent-2] Extracting attributes via ${modelName} (Attempt ${attempt + 1})...`);
                    const genAI = new GoogleGenerativeAI(geminiKey);
                    const model = genAI.getGenerativeModel({ model: modelName });
                    const result = await model.generateContent(prompt);
                    let jsonText = result.response.text();

                    if (jsonText.includes("```json")) jsonText = jsonText.split("```json")[1].split("```")[0];
                    else if (jsonText.includes("```")) jsonText = jsonText.split("```")[1].split("```")[0];

                    const parsed = JSON.parse(jsonText.trim());
                    if (parsed) return parsed;
                } catch (e: any) {
                    if (e.message && e.message.includes("429")) {
                        console.warn(`[Agent-2] Rate limited on ${modelName} (429). Retrying in ${currentDelay / 1000}s...`);
                        await delay(currentDelay);
                        currentDelay *= 2; // exponential backoff
                        attempt++;
                    } else {
                        console.warn(`[Agent-2] Extraction failed with ${modelName}:`, e.message);
                        break; // break retry loop for non-429 errors
                    }
                }
            }
        }
    }
    return null;
}

// Agent 3: Rescrape specific missing attribute
export async function extractMissingAttribute(attribute: string, text: string): Promise<string> {
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) return 'Unknown';

    console.log(`[Agent-3] Scanning new text specifically for missing attribute: ${attribute}`);

    const prompt = `
    Analyze the following text regarding a road accident.
    I am ONLY looking for information related to a specific missing attribute: "${attribute}".
    Read carefully. If the text mentions ANY detail, cause, context, or factor related to "${attribute}", extract it.
    Be as descriptive as necessary to capture the maximum amount of detail/features for this attribute (e.g., instead of just "car", extract "speeding white sedan hit by truck").
    If the text absolutely DOES NOT mention anything related to this attribute, reply with exactly "Unknown".
    
    Text:
    "${text.substring(0, 10000)}"
    `;

    let attempt = 0;
    let currentDelay = 15000;
    const maxRetries = 3;

    while (attempt < maxRetries) {
        try {
            const genAI = new GoogleGenerativeAI(geminiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            const result = await model.generateContent(prompt);
            const answer = result.response.text().trim();

            // Clean up markdown or conversational prefixes
            if (answer.toLowerCase().includes('unknown')) return 'Unknown';
            return answer.replace(/[\n\r"]/g, '').substring(0, 100);
        } catch (e: any) {
            if (e.message && e.message.includes("429")) {
                console.warn(`[Agent-3] Rate limited (429) on ${attribute}. Retrying in ${currentDelay / 1000}s...`);
                await delay(currentDelay);
                currentDelay *= 2; // exponential backoff
                attempt++;
            } else {
                console.warn(`[Agent-3] Targeted extraction failed for ${attribute}:`, e.message);
                return 'Unknown';
            }
        }
    }

    return 'Unknown';
}
