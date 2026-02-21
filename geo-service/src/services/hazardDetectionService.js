/**
 * Detects specialized hazard tags from Overpass data
 * @param {Array} elements 
 * @returns {Object}
 */
const detectHazards = (elements) => {
    const hazards = new Set();
    let hazard_risk_score = 0;

    elements.forEach(el => {
        if (!el.tags) return;

        const tags = el.tags;

        // Surface Check
        if (tags.surface === 'unpaved' || tags.surface === 'gravel' || tags.surface === 'dirt') {
            hazards.add('unpaved_road');
            hazard_risk_score += 0.2;
        }

        // Hazard Tag
        if (tags.hazard) {
            hazards.add(`hazard_${tags.hazard}`);
            hazard_risk_score += 0.25;
        }

        // Special Zones
        if (tags.amenity === 'school' || tags.school_zone === 'yes') {
            hazards.add('school_zone');
            hazard_risk_score += 0.25;
        }

        // Crossings & Railways
        if (tags.railway === 'level_crossing') {
            hazards.add('railway_crossing');
            hazard_risk_score += 0.3;
        }
        if (tags.highway === 'crossing') {
            hazards.add('pedestrian_crossing');
            hazard_risk_score += 0.15;
        }

        // Infrastructure types
        if (tags.bridge === 'yes') {
            hazards.add('bridge');
            // Synergy bonus logic if other factors exist
        }
        if (tags.tunnel === 'yes') {
            hazards.add('tunnel');
            hazard_risk_score += 0.1;
        }
    });

    // Bridge + Curve synergy bonus
    // We only detect bridge here, curve is in roadAnalysis
    // This is a simplified check for the element itself
    if (hazards.has('bridge')) hazard_risk_score += 0.1;

    return {
        hazard_tags_detected: Array.from(hazards),
        hazard_risk_score: Math.min(hazard_risk_score, 1).toFixed(2)
    };
};

module.exports = { detectHazards };
