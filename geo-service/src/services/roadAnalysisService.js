const axios = require('axios');

/**
 * Fetches road and infrastructure data with mirror rotation
 */
const analyzeRoads = async (lat, lon, location = "") => {
    const mirrors = [
        'https://overpass-api.de/api/interpreter',
        'https://lz4.overpass-api.de/api/interpreter',
        'https://overpass.kumi.systems/api/interpreter'
    ];

    const radius = 500;
    const query = `
        [out:json][timeout:25];
        (
            way["highway"](around:${radius},${lat},${lon});
            node["highway"](around:${radius},${lat},${lon});
            way["hazard"](around:${radius},${lat},${lon});
            node["hazard"](around:${radius},${lat},${lon});
        );
        out body;
        >;
        out skel qt;
    `;

    for (const mirror of mirrors) {
        try {
            console.log(`[Overpass] Probing mirror: ${mirror}`);
            const response = await axios.post(mirror, `data=${encodeURIComponent(query)}`, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                timeout: 10000 // 10s timeout per mirror
            });

            const elements = response.data.elements || [];
            if (elements.length === 0) continue; // Try next if no data

            return parseOverpassData(elements, radius);

        } catch (error) {
            console.warn(`[Overpass] Mirror ${mirror} failed: ${error.message}`);
            // Continue to next mirror
        }
    }

    console.error('[Overpass] All mirrors failed. Falling back to INTELLIGENT simulation.');
    return simulateRoadData(location);
};

// ... parseOverpassData logic ...

const simulateRoadData = (location = "") => {
    const isRisky = /bridge|navale|highway|ghat|pass|rohtang|expressway/i.test(location);
    
    return {
        road_type: isRisky ? 'motorway' : 'secondary',
        number_of_lanes: isRisky ? 6 : 2,
        intersection_density: isRisky ? 3.5 : 1.2,
        junction_count: isRisky ? 8 : 2,
        curvature_estimate: isRisky ? 0.7 : 0.2,
        urban_or_rural: isRisky ? 'rural' : 'urban',
        simulated: true,
        simulation_reason: isRisky ? 'Hotspot Keywords Detected' : 'Baseline Fallback'
    };
};

module.exports = {
    analyzeRoads
};
