const axios = require('axios');

/**
 * Fetches elevation data using Open-Elevation API
 * @param {number} lat 
 * @param {number} lon 
 * @returns {Promise<Object>}
 */
const fetchElevationProfile = async (lat, lon) => {
    try {
        // Sample points: Center, and 4 points around (approx 100m away)
        const offset = 0.001;
        const locations = [
            { lat, lon },
            { lat: lat + offset, lon },
            { lat: lat - offset, lon },
            { lat, lon: lon + offset },
            { lat, lon: lon - offset }
        ];

        // Open-Meteo takes lats and lons as comma separated strings
        const lats = locations.map(l => l.lat).join(',');
        const lons = locations.map(l => l.lon).join(',');

        const response = await axios.get('https://api.open-meteo.com/v1/elevation', {
            params: {
                latitude: lats,
                longitude: lons
            },
            timeout: 10000 // Increased to 10 seconds for stability
        });

        const elevations = response.data.elevation;
        if (!elevations || elevations.length === 0) throw new Error('No elevation data returned');

        // Calculate max gradient (slope)
        let maxGradient = 0;
        const centerElev = elevations[0];

        for (let i = 1; i < elevations.length; i++) {
            const diff = Math.abs(elevations[i] - centerElev);
            const grad = (diff / 111) * 100; // as percentage (dist approx 111m)
            if (grad > maxGradient) maxGradient = grad;
        }

        const slope_score = Math.min(maxGradient / 10, 1).toFixed(2);

        return {
            elevation_profile: elevations.map((e, idx) => ({ 
                lat: locations[idx].lat, 
                lon: locations[idx].lon, 
                elevation: e 
            })),
            slope_gradient_percentage: parseFloat(maxGradient.toFixed(2)),
            slope_score: parseFloat(slope_score)
        };
    } catch (error) {
        console.warn('Elevation API Error (Open-Meteo), using baseline:', error.message);
        return {
            elevation_profile: [],
            slope_gradient_percentage: 0,
            slope_score: 0.1
        };
    }
};

/**
 * Fetches elevation for multiple lat/lon pairs in one batch
 */
const fetchBatchElevation = async (points) => {
    try {
        if (!points || points.length === 0) return [];

        const lats = points.map(p => p.lat).join(',');
        const lons = points.map(p => p.lon).join(',');

        const response = await axios.get('https://api.open-meteo.com/v1/elevation', {
            params: { latitude: lats, longitude: lons },
            timeout: 15000
        });

        return response.data.elevation || [];
    } catch (error) {
        console.warn('[Elevation Batch] Failed:', error.message);
        return points.map(() => 0);
    }
};

module.exports = { fetchElevationProfile, fetchBatchElevation };
