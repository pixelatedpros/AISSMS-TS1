const axios = require('axios');
const { getDistance } = require('../utils/haversine');
const { segmentRoad } = require('../utils/segmenter');

const MIRRORS = [
    'https://overpass-api.de/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
];

/**
 * Helper to fetch from mirrors with retries
 */
const fetchFromOverpass = async (query) => {
    for (const mirror of MIRRORS) {
        try {
            console.log(`[CorridorService] Attempting mirror: ${mirror}`);
            const response = await axios.post(mirror, `data=${encodeURIComponent(query)}`, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                timeout: 30000 // Increased to 30s for large corridor queries
            });
            if (response.data && response.data.elements) return response.data.elements;
        } catch (err) {
            console.warn(`[CorridorService] Mirror ${mirror} failed: ${err.message}`);
        }
    }
    throw new Error('All Overpass mirrors failed for corridor analysis. Please try again in a few moments.');
};

/**
 * Searches for ways with a specific name/ref around a coordinate 
 * to find the full path.
 */
const getHighwayCorridor = async (lat, lon, distanceKm = 10) => {
    try {
        // 1. Find the primary way at the target location
        const initialQuery = `
            [out:json][timeout:25];
            way(around:100, ${lat}, ${lon})["highway"];
            out body;
        `;
        
        const initialElements = await fetchFromOverpass(initialQuery);
        const initialWays = initialElements.filter(e => e.type === 'way');
        
        if (initialWays.length === 0) throw new Error('No highway found at this location');

        // Identify dominant way
        const highwayRank = { motorway: 1, trunk: 2, primary: 3, secondary: 4 };
        initialWays.sort((a, b) => (highwayRank[a.tags.highway] || 99) - (highwayRank[b.tags.highway] || 99));
        
        const primaryWay = initialWays[0];
        const roadName = primaryWay.tags.name || primaryWay.tags.ref || 'Unnamed Road';
        const roadType = primaryWay.tags.highway;

        console.log(`[CorridorService] Primary Road Identified: ${roadName} (${roadType})`);

        // 2. Fetch full corridor nodes within 10km bbox
        const latOffset = 0.08; // Roughly 8-9km (safer area for public APIs)
        const lonOffset = 0.08;
        const bbox = `${lat - latOffset},${lon - lonOffset},${lat + latOffset},${lon + lonOffset}`;
        
        // Optimize: include roadType in search to reduce data volume
        const querySelector = primaryWay.tags.name 
            ? `way["highway"="${roadType}"]["name"="${roadName.replace(/"/g, '\\"')}"](${bbox});`
            : `way["highway"="${roadType}"]["ref"="${primaryWay.tags.ref || ''}"](${bbox});`;

        const corridorQuery = `
            [out:json][timeout:50];
            (${querySelector});
            (._; >;);
            out body;
        `;
        
        const elements = await fetchFromOverpass(corridorQuery);

        const nodesMap = {};
        const nodeUsage = {};
        
        elements.filter(e => e.type === 'node').forEach(n => {
            nodesMap[n.id] = { lat: n.lat, lon: n.lon };
        });

        const ways = elements.filter(e => e.type === 'way');
        
        ways.forEach(w => {
            w.nodes.forEach(nid => {
                nodeUsage[nid] = (nodeUsage[nid] || 0) + 1;
            });
        });

        let nodeSequence = [];
        ways.forEach(w => {
            w.nodes.forEach(nid => {
                if (nodesMap[nid]) {
                    nodeSequence.push({ 
                        ...nodesMap[nid], 
                        id: nid,
                        isIntersection: nodeUsage[nid] > 1
                    });
                }
            });
        });

        // Reconstruct spatial path
        nodeSequence.sort((a, b) => {
            const da = getDistance(lat, lon, a.lat, a.lon);
            const db = getDistance(lat, lon, b.lat, b.lon);
            return da - db;
        });

        const segments = segmentRoad(nodeSequence, 1, { lat, lon });

        return {
            roadName,
            roadType,
            segments,
            rawElements: elements
        };

    } catch (error) {
        console.error('[CorridorAnalysis Error]:', error.message);
        throw error;
    }
};

module.exports = { getHighwayCorridor };
