import mongoose, { Schema, Document } from 'mongoose';

export interface IScrapeLog extends Document {
    campaignId: mongoose.Types.ObjectId;
    step: string;
    status: 'info' | 'success' | 'warning' | 'error';
    message: string;
    timestamp: Date;
}

const ScrapeLogSchema: Schema = new Schema({
    campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
    step: { type: String, required: true },
    status: {
        type: String,
        enum: ['info', 'success', 'warning', 'error'],
        default: 'info',
    },
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
});

export default mongoose.models.ScrapeLog || mongoose.model<IScrapeLog>('ScrapeLog', ScrapeLogSchema);
