import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Campaign from '@/models/Campaign';
import Accident from '@/models/Accident';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        console.log(`[API_DEBUG] Request received for ID: ${id}`);
        await dbConnect();

        const campaign = await Campaign.findById(id).lean();
        if (!campaign) {
            console.error(`[API_DEBUG] Campaign totally not found in DB: ${id}`);
            return NextResponse.json({ error: `Campaign not found in database for ID: ${id}` }, { status: 404 });
        }
        console.log(`[API_DEBUG] Found campaign object: ${campaign.locationName}`);

        const accidents = await Accident.find({ campaignId: id }).lean();
        console.log(`[API_DEBUG] Found ${accidents.length} related accident records`);

        return NextResponse.json({
            campaign,
            accidents
        });

    } catch (error: any) {
        console.error(`[API_DEBUG] CRITICAL ERROR for ${id}: ${error.message}`);
        console.error(error.stack);
        return NextResponse.json({ error: `Server Error: ${error.message}` }, { status: 500 });
    }
}
