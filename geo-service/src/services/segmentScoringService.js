const { fetchWeatherData } = require('./weatherService');
const { fetchElevationProfile } = require('./elevationService');
const { detectHazards } = require('./hazardDetectionService');
const { getTemporalRisk } = require('./temporalService');
const { computeRiskScore } = require('./scoringService');

/**
 * Scores a single segment of the corridor.
 */
const scoreSegment = async (segment, globalContext) => {
    const { nodes, km_marker } = segment;
    const centerNode = nodes[Math.floor(nodes.length / 2)];

    // 1. Gather infrastructure metrics specific to these nodes
    const junctionCount = nodes.filter(n => n.isIntersection).length; 
    const curvature = Math.min(nodes.length / 10, 1); 

    // 2. Use pre-fetched elevation for this segment center
    const elevation = globalContext.preFetchedElevation || 0;
    const elevationData = {
        slope_score: 0.1, // Basic baseline
        slope_gradient_percentage: 2, // Estimated
        elevation: elevation
    };

    // If we have multiple nodes, we could estimate slope if we had more data, 
    // but for now we follow the pre-fetched center point logic.

    // 3. Hazards in this segment
    // (Assuming segment.rawElements passed for hazard detection)
    const hazardData = detectHazards(segment.rawElements || []);

    // 4. Combine with global weather/temporal
    const scores = await computeRiskScore({
        roadData: {
            curvature_estimate: curvature,
            intersection_density: junctionCount, // Per KM
            junction_count: junctionCount,
            urban_or_rural: globalContext.roadType === 'motorway' ? 'rural' : 'urban', // Heuristic
            number_of_lanes: 2
        },
        weatherData: globalContext.weatherData,
        hazardData,
        elevationData,
        temporalRisk: globalContext.temporalRisk
    });

    return {
        km_marker,
        segment_risk_score: scores.overall_infrastructure_risk_score,
        breakdown: scores.risk_breakdown,
        center_coords: { lat: centerNode.lat, lon: centerNode.lon }
    };
};

module.exports = { scoreSegment };
