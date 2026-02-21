import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaign extends Document {
    locationName: string;
    latitude?: number;
    longitude?: number;
    status: 'pending' | 'geo_complete' | 'scraping' | 'completed';
    accidentCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const CampaignSchema: Schema = new Schema(
    {
        locationName: { type: String, required: true },
        latitude: { type: Number },
        longitude: { type: Number },
        status: {
            type: String,
            enum: ['pending', 'geo_complete', 'scraping', 'completed'],
            default: 'pending',
        },
        accidentCount: { type: Number, default: 0 },
    },
    { timestamps: true }
);

export default mongoose.models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema);
