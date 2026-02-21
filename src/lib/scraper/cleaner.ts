import { getSimilarity } from './deduper';

export function normalizeAccidentData(data: any) {
    return {
        title: (data.title || 'Untitled Accident').trim(),
        description: (data.description || 'No description available').trim(),
        source: (data.source || 'Scraper Agent').trim(),
        date: data.date instanceof Date ? data.date : new Date(data.date || Date.now()),
        campaignId: data.campaignId,
        rawText: data.rawText,

        longitude: data.longitude || 'Unknown',
        latitude: data.latitude || 'Unknown',
        Police_Force: data.Police_Force || 'Unknown',
        Accident_Severity: data.Accident_Severity || 'Unknown',
        Number_of_Vehicles: Math.max(0, Number(data.Number_of_Vehicles) || 0),
        Number_of_Casualties: Math.max(0, Number(data.Number_of_Casualties) || 0),
        Day_of_Week: data.Day_of_Week || 'Unknown',
        Time: data.Time || 'Unknown',
        Local_Authority_District: data.Local_Authority_District || 'Unknown',
        Local_Authority_Highway: data.Local_Authority_Highway || 'Unknown',
        First_Road_Class: data.First_Road_Class || 'Unknown',
        First_Road_Number: data.First_Road_Number || 'Unknown',
        Road_Type: data.Road_Type || 'Unknown',
        Speed_limit: data.Speed_limit || 'Unknown',
        Junction_Detail: data.Junction_Detail || 'Unknown',
        Junction_Control: data.Junction_Control || 'Unknown',
        Second_Road_Class: data.Second_Road_Class || 'Unknown',
        Second_Road_Number: data.Second_Road_Number || 'Unknown',
        Pedestrian_Crossing_Human_Control: data.Pedestrian_Crossing_Human_Control || 'Unknown',
        Pedestrian_Crossing_Physical_Facilities: data.Pedestrian_Crossing_Physical_Facilities || 'Unknown',
        Light_Conditions: data.Light_Conditions || 'Unknown',
        Weather_Conditions: data.Weather_Conditions || 'Unknown',
        Road_Surface_Conditions: data.Road_Surface_Conditions || 'Unknown',
        Special_Conditions_at_Site: data.Special_Conditions_at_Site || 'Unknown',
        Carriageway_Hazards: data.Carriageway_Hazards || 'Unknown',
        Urban_or_Rural_Area: data.Urban_or_Rural_Area || 'Unknown',
        Did_Police_Officer_Attend_Scene_of_Accident: data.Did_Police_Officer_Attend_Scene_of_Accident || 'Unknown',
        LSOA_of_Accident_Location: data.LSOA_of_Accident_Location || 'Unknown',
        Incident_Date: data.Incident_Date || data.dateOfIncident || 'Unknown',
    };
}

// Logic for fuzzy deduplication during processing
export function isDuplicate(newTitle: string, existingTitles: string[]) {
    for (const title of existingTitles) {
        if (getSimilarity(newTitle, title) > 0.85) return true;
    }
    return false;
}
