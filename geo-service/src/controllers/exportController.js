const GeoAnalysis = require('../models/GeoAnalysis');

/**
 * Export specific analysis as GeoJSON
 */
exports.exportGeoJSON = async (req, res) => {
    try {
        const analysis = await GeoAnalysis.findById(req.params.id);
        if (!analysis) return res.status(404).json({ error: 'Analysis not found' });

        const geojson = {
            type: "FeatureCollection",
            features: [
                {
                    type: "Feature",
                    geometry: {
                        type: "Point",
                        coordinates: [analysis.coordinates.longitude, analysis.coordinates.latitude]
                    },
                    properties: {
                        location_name: analysis.location_name,
                        overall_risk: analysis.overall_infrastructure_risk_score,
                        risk_category: analysis.risk_category,
                        weather_risk: analysis.weather_risk_score,
                        hazard_risk: analysis.hazard_risk_score,
                        slope_gradient: analysis.slope_gradient_percentage,
                        road_type: analysis.road_type,
                        created_at: analysis.created_at
                    }
                }
            ]
        };

        res.status(200).json(geojson);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
