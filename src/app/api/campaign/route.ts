import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Campaign from '@/models/Campaign';
import { getGeocode } from '@/utils/geocode';
import { runScraper } from '@/lib/scraper/orchestrator';

export async function POST(req: NextRequest) {
    try {
        await dbConnect(); // Moved inside try-catch

        const { locationName } = await req.json();

        if (!locationName) {
            return NextResponse.json({ error: 'locationName is required' }, { status: 400 });
        }

        // 1. Enforce Singleton Scraper (Prevent Multi-Process Quota Exhaustion)
        const activeCampaign = await Campaign.findOne({ status: 'scraping' });
        if (activeCampaign) {
            return NextResponse.json({
                error: `System Busy: A scraper is currently gathering intelligence for "${activeCampaign.locationName}". Please wait for it to finish to avoid API quota limits.`
            }, { status: 429 });
        }

        // 2. Geocode location
        const { latitude, longitude } = await getGeocode(locationName);

        // 3. Create campaign
        const campaign = await Campaign.create({
            locationName,
            latitude,
            longitude,
            status: 'geo_complete'
        });

        // 3. Trigger scraper (background/async)
        // In Next.js API routes, we can't easily run long background tasks without a worker or persistent trigger,
        // but for the demo, we'll fire and forget or let it run since it's a small task.
        // In a real VPC, we might use a message queue.
        runScraper(campaign._id.toString(), locationName);

        return NextResponse.json({
            message: 'Campaign created and scraping triggered',
            campaignId: campaign._id,
            location: { latitude, longitude }
        }, { status: 201 });

    } catch (error: any) {
        console.error('Campaign creation failed:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        await dbConnect(); // Moved inside try-catch
        const campaigns = await Campaign.find().sort({ createdAt: -1 });
        return NextResponse.json(campaigns);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
