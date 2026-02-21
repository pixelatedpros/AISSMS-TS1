const CorridorAnalysis = require('../models/CorridorAnalysis');
const { geocodeLocation } = require('../services/geocodeService');
const { getHighwayCorridor } = require('../services/corridorAnalysisService');
const { scoreSegment } = require('../services/segmentScoringService');
const { fetchWeatherData } = require('../services/weatherService');
const { getTemporalRisk } = require('../services/temporalService');

exports.analyzeCorridor = async (req, res) => {
    try {
        const { location, distance_km = 10 } = req.body;

        if (!location) {
            return res.status(400).json({ error: 'Location is required' });
        }

        console.log(`[CorridorController] Analyzing corridor for: ${location}`);

        // 1. Geocode center
        const coords = await geocodeLocation(location);

        // 2. Fetch Global Context (Weather & Temporal)
        const [weatherData, temporalRisk] = await Promise.all([
            fetchWeatherData(coords.latitude, coords.longitude),
            getTemporalRisk()
        ]);

        // 3. Extract Road Graph
        const corridor = await getHighwayCorridor(coords.latitude, coords.longitude, distance_km);
        
        // 4. Batch Fetch Elevation for all segment centers to avoid 429
        const segmentCenters = corridor.segments.map(seg => {
            const node = seg.nodes[Math.floor(seg.nodes.length / 2)];
            return { lat: node.lat, lon: node.lon };
        });
        
        console.log(`[CorridorController] Batch sampling topography for ${segmentCenters.length} points...`);
        const { fetchBatchElevation } = require('../services/elevationService');
        const elevations = await fetchBatchElevation(segmentCenters);

        // 5. Process Segments
        const scoredSegments = [];
        const segmentData = corridor.segments.map((seg, idx) => ({
            ...seg,
            km_marker: idx - Math.floor(corridor.segments.length / 2),
            rawElements: corridor.rawElements,
            preFetchedElevation: elevations[idx] || 100 // baseline
        }));

        for (const segment of segmentData) {
            const result = await scoreSegment(segment, {
                roadType: corridor.roadType,
                weatherData,
                temporalRisk,
                preFetchedElevation: segment.preFetchedElevation
            });
            scoredSegments.push(result);
        }

        // 5. Aggregation Logic
        const risks = scoredSegments.map(s => s.segment_risk_score);
        const centralIdx = Math.floor(scoredSegments.length / 2);
        
        const central_segment_risk = scoredSegments[centralIdx]?.segment_risk_score || 0;
        const max_segment_risk = Math.max(...risks);
        const avg_risk = risks.reduce((a, b) => a + b, 0) / risks.length;
        
        const upstream = scoredSegments.slice(0, centralIdx);
        const downstream = scoredSegments.slice(centralIdx + 1);
        
        const upstream_avg = upstream.length > 0 ? upstream.reduce((a, b) => a + b.segment_risk_score, 0) / upstream.length : 0;
        const downstream_avg = downstream.length > 0 ? downstream.reduce((a, b) => a + b.segment_risk_score, 0) / downstream.length : 0;
        
        const hotspot = scoredSegments.find(s => s.segment_risk_score === max_segment_risk);
        
        // Mathematical Model: Weighted toward the worst segment
        const corridor_overall_risk = (0.4 * max_segment_risk) + (0.3 * central_segment_risk) + (0.3 * avg_risk);
        
        const risk_accumulation_flag = downstream_avg > upstream_avg * 1.2; // 20% increase indicates trend

        let risk_category = 'Low';
        if (corridor_overall_risk > 0.3) risk_category = 'Medium';
        if (corridor_overall_risk > 0.6) risk_category = 'High';

        const finalResult = new CorridorAnalysis({
            location_name: location,
            road_name: corridor.roadName,
            road_type: corridor.roadType,
            corridor_length_km: scoredSegments.length,
            segment_count: scoredSegments.length,
            segments: scoredSegments,
            central_segment_risk: parseFloat(central_segment_risk.toFixed(2)),
            upstream_avg_risk: parseFloat(upstream_avg.toFixed(2)),
            downstream_avg_risk: parseFloat(downstream_avg.toFixed(2)),
            max_segment_risk: parseFloat(max_segment_risk.toFixed(2)),
            hotspot_km_marker: hotspot?.km_marker || 0,
            risk_accumulation_flag,
            corridor_overall_risk: parseFloat(corridor_overall_risk.toFixed(2)),
            risk_category,
            metadata: {
                center_coords: coords,
                weather: weatherData
            }
        });

        await finalResult.save();
        res.status(200).json(finalResult);

    } catch (error) {
        console.error('[CorridorController Error]:', error);
        res.status(500).json({ error: 'Corridor Analysis Failed', message: error.message });
    }
};
