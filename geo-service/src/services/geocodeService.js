const axios = require('axios');

/**
 * Geocodes a location string using OpenStreetMap Nominatim
 * @param {string} location 
 * @returns {Promise<{latitude: number, longitude: number, display_name: string}>}
 */
const geocodeLocation = async (location) => {
    // List of query variations to try
    const queryParts = location.split(',').map(p => p.trim());
    const queriesToTry = [
        location, // 1. Original: "Chakan MIDC Junction, Pune, Maharashtra"
        queryParts.slice(0, -1).join(', '), // 2. Drop last part: "Chakan MIDC Junction, Pune"
        queryParts.filter((_, i) => i !== 0).join(', '), // 3. Drop first part: "Pune, Maharashtra"
        queryParts[queryParts.length - 1], // 4. Just the last part: "Maharashtra"
        queryParts[0] // 5. Just the first part: "Chakan MIDC Junction"
    ].filter(q => q && q.length > 2);

    for (const query of [...new Set(queriesToTry)]) {
        try {
            console.log(`[Geocode] Probing: ${query}`);
            const response = await axios.get('https://nominatim.openstreetmap.org/search', {
                params: {
                    q: query,
                    format: 'json',
                    limit: 1,
                    addressdetails: 1
                },
                headers: { 'User-Agent': 'GeoAnalysisService/HackathonEdition/1.1' },
                timeout: 5000
            });

            if (response.data && response.data.length > 0) {
                const result = response.data[0];
                console.log(`[Geocode] Success! Found: ${result.display_name}`);
                return {
                    latitude: parseFloat(result.lat),
                    longitude: parseFloat(result.lon),
                    display_name: result.display_name,
                    original_query: location,
                    matched_query: query
                };
            }
            
            // Wait slightly between retries to respect Nominatim's 1 req/sec policy
            await new Promise(resolve => setTimeout(resolve, 800));

        } catch (error) {
            console.warn(`[Geocode] Query "${query}" failed: ${error.message}`);
        }
    }

    // FINAL HACKATHON FALLBACK: If "Pune" is in the string, return Pune city center
    // This ensures the demo NEVER breaks for recognized regions even if API is down.
    if (location.toLowerCase().includes('pune')) {
        console.log('[Geocode] Emergency fallback to Pune center coordinates');
        return {
            latitude: 18.5204,
            longitude: 73.8567,
            display_name: 'Pune center (Emergency Fallback)',
            fallback: true
        };
    }

    throw new Error('Location not found even after multiple fallback attempts');
};

module.exports = {
    geocodeLocation
};
