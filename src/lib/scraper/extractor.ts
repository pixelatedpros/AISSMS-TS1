import { CAUSE_KEYWORDS, VEHICLE_TYPES, WEATHER_KEYWORDS } from './keywords';

export function extractAccidentDetails(text: string) {
    const lowercaseText = text.toLowerCase();

    // 1. Extract casualties (improved patterns)
    // Matches patterns like "5 died", "3 killed", "10 injured", "2 fatalities"
    const casualtyPatterns = [
        /(\d+)\s*(people|persons|individuals|deaths|killed|fatalities|casualties|injured|dead|deceased)/gi,
        /(death|fatality|casualty|injury)\s*count\s*(?:is|was|of)\s*(\d+)/gi,
        /(?:died|killed|injured)\s*(\d+)\s*(?:people|persons)?/gi
    ];

    // 1. Extract fatalities and injuries (refined)
    const fatalPattern = /(\d+)\s*(?:deaths|killed|fatalities|fatal|died|dead|deceased)/gi;
    const injuryPattern = /(\d+)\s*(?:injured|persons injured|hospitalized|wounded|casualties)/gi;

    let fatalityCount = 0;
    let injuryCount = 0;

    const fatalMatches = [...text.matchAll(fatalPattern)];
    if (fatalMatches.length > 0) {
        fatalityCount = Math.max(...fatalMatches.map(m => parseInt(m[1])));
    }

    const injuryMatches = [...text.matchAll(injuryPattern)];
    if (injuryMatches.length > 0) {
        injuryCount = Math.max(...injuryMatches.map(m => parseInt(m[1])));
    }

    // Update total casualties if they are missing but we found fatal/injured
    let totalCasualties = fatalityCount + injuryCount;

    // 2. Extract vehicles involved
    const vehicleCountRegex = /(\d+)\s*(vehicles?|cars?|trucks?|bikes?|motorcycles?|autos?|buses?)/gi;
    const vehicleMatches = [...text.matchAll(vehicleCountRegex)];
    let vehiclesInvolved = 0;
    if (vehicleMatches.length > 0) {
        vehiclesInvolved = Math.max(...vehicleMatches.map(m => parseInt(m[1])));
    } else {
        const uniqueTypes = VEHICLE_TYPES.filter(type => lowercaseText.includes(type));
        vehiclesInvolved = uniqueTypes.length > 0 ? uniqueTypes.length : 1;
    }

    // 3. Extract Time of Incident
    const timeRegex = /(\d{1,2}[:.]\d{2}\s*(?:am|pm|hrs|hours)?|\d{1,2}\s*(?:am|pm))/gi;
    const timeMatch = text.match(timeRegex);
    const incidentTime = timeMatch ? timeMatch[0] : undefined;

    // 4. Driver State Detection
    let driverState: 'Drunk' | 'Sober' | 'Fatigued' | 'Unknown' = 'Unknown';
    if (lowercaseText.includes('drunk') || lowercaseText.includes('alcohol') || lowercaseText.includes('intoxicated') || lowercaseText.includes('liquor')) {
        driverState = 'Drunk';
    } else if (lowercaseText.includes('asleep') || lowercaseText.includes('fatigue') || lowercaseText.includes('drowsy')) {
        driverState = 'Fatigued';
    } else if (lowercaseText.includes('sober')) {
        driverState = 'Sober';
    }

    // 5. Incident Reason Determination
    let incidentReason = 'Unknown';
    const reasonMap: Record<string, string> = {
        'oil spill': 'Oil Spill',
        'brake failure': 'Brake Failure',
        'tire burst': 'Tire Burst',
        'pothole': 'Potholes',
        'speeding': 'Overspeeding',
        'drunk': 'Drunk Driving',
        'wrong side': 'Wrong Side Driving',
        'overtaking': 'Overtaking',
        'poor lighting': 'Poor Lighting',
        'construction': 'Construction Zone',
        'animal': 'Animal Crossing',
        'slippery': 'Slippery Road',
        'black spot': 'Black Spot',
        'blind curve': 'Blind Curve',
        'poor road': 'Maintenance Issue'
    };

    for (const [kw, label] of Object.entries(reasonMap)) {
        if (lowercaseText.includes(kw)) {
            incidentReason = label;
            break;
        }
    }

    // 6. Extract mentioned causes (general keywords)
    const mentionedCauses = Array.from(new Set([
        ...CAUSE_KEYWORDS.filter(keyword => lowercaseText.includes(keyword)),
        ...(incidentReason !== 'Unknown' ? [incidentReason.toLowerCase()] : [])
    ]));

    // 7. Extract weather condition
    const weatherCondition = WEATHER_KEYWORDS.find(weather => lowercaseText.includes(weather)) || 'Unknown';

    // 8. Extract vehicle types
    const detectedVehicleTypes = VEHICLE_TYPES.filter(type => lowercaseText.includes(type));

    // 9. Determine severity
    let severity: 'Fatal' | 'Serious' | 'Slight' | 'Unknown' = 'Unknown';
    if (fatalityCount > 0 || lowercaseText.includes('death') || lowercaseText.includes('killed')) {
        severity = 'Fatal';
    } else if (injuryCount > 5 || lowercaseText.includes('serious') || lowercaseText.includes('critical')) {
        severity = 'Serious';
    } else if (injuryCount > 0 || lowercaseText.includes('injured')) {
        severity = 'Slight';
    }

    return {
        longitude: 'Unknown',
        latitude: 'Unknown',
        Police_Force: 'Unknown',
        Accident_Severity: severity,
        Number_of_Vehicles: vehiclesInvolved,
        Number_of_Casualties: totalCasualties,
        Day_of_Week: 'Unknown',
        Time: incidentTime || 'Unknown',
        Local_Authority_District: 'Unknown',
        Local_Authority_Highway: 'Unknown',
        First_Road_Class: 'Unknown',
        First_Road_Number: 'Unknown',
        Road_Type: 'Unknown',
        Speed_limit: 'Unknown',
        Junction_Detail: 'Unknown',
        Junction_Control: 'Unknown',
        Second_Road_Class: 'Unknown',
        Second_Road_Number: 'Unknown',
        Pedestrian_Crossing_Human_Control: 'Unknown',
        Pedestrian_Crossing_Physical_Facilities: 'Unknown',
        Light_Conditions: incidentReason.includes('Lighting') ? 'Poor' : 'Unknown',
        Weather_Conditions: weatherCondition,
        Road_Surface_Conditions: incidentReason.includes('Slippery') ? 'Slippery' : 'Unknown',
        Special_Conditions_at_Site: 'Unknown',
        Carriageway_Hazards: 'Unknown',
        Urban_or_Rural_Area: 'Unknown',
        Did_Police_Officer_Attend_Scene_of_Accident: 'Unknown',
        LSOA_of_Accident_Location: 'Unknown'
    };
}
