import mongoose, { Schema, Document } from 'mongoose';

export interface IAccident extends Document {
    campaignId: mongoose.Types.ObjectId;
    source: string;
    title: string;
    description: string;
    date: Date; // Keep the original JS date for dashboard sorting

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

    rawText?: string;
    createdAt: Date;
}

const AccidentSchema: Schema = new Schema(
    {
        campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
        source: { type: String },
        title: { type: String, required: true },
        description: { type: String },
        date: { type: Date },

        longitude: { type: String, default: 'Unknown' },
        latitude: { type: String, default: 'Unknown' },
        Police_Force: { type: String, default: 'Unknown' },
        Accident_Severity: { type: String, default: 'Unknown' },
        Number_of_Vehicles: { type: Number, default: 0 },
        Number_of_Casualties: { type: Number, default: 0 },
        Day_of_Week: { type: String, default: 'Unknown' },
        Time: { type: String, default: 'Unknown' },
        Local_Authority_District: { type: String, default: 'Unknown' },
        Local_Authority_Highway: { type: String, default: 'Unknown' },
        First_Road_Class: { type: String, default: 'Unknown' },
        First_Road_Number: { type: String, default: 'Unknown' },
        Road_Type: { type: String, default: 'Unknown' },
        Speed_limit: { type: String, default: 'Unknown' },
        Junction_Detail: { type: String, default: 'Unknown' },
        Junction_Control: { type: String, default: 'Unknown' },
        Second_Road_Class: { type: String, default: 'Unknown' },
        Second_Road_Number: { type: String, default: 'Unknown' },
        Pedestrian_Crossing_Human_Control: { type: String, default: 'Unknown' },
        Pedestrian_Crossing_Physical_Facilities: { type: String, default: 'Unknown' },
        Light_Conditions: { type: String, default: 'Unknown' },
        Weather_Conditions: { type: String, default: 'Unknown' },
        Road_Surface_Conditions: { type: String, default: 'Unknown' },
        Special_Conditions_at_Site: { type: String, default: 'Unknown' },
        Carriageway_Hazards: { type: String, default: 'Unknown' },
        Urban_or_Rural_Area: { type: String, default: 'Unknown' },
        Did_Police_Officer_Attend_Scene_of_Accident: { type: String, default: 'Unknown' },
        LSOA_of_Accident_Location: { type: String, default: 'Unknown' },
        Incident_Date: { type: String, default: 'Unknown' },

        rawText: { type: String }
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.models.Accident || mongoose.model<IAccident>('Accident', AccidentSchema);
