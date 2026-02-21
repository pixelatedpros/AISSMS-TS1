// const GeoAnalysis = require('../models/GeoAnalysis');
const { geocodeLocation } = require('../services/geocodeService');
const { analyzeRoads } = require('../services/roadAnalysisService');
const { computeRiskScore } = require('../services/scoringService');
const { fetchWeatherData } = require('../services/weatherService');
const { detectHazards } = require('../services/hazardDetectionService');
const { fetchElevationProfile } = require('../services/elevationService');
const { getTemporalRisk } = require('../services/temporalService');

const { calibrateWeights } = require('../services/weightCalibrationService');

/**
 * Main analysis endpoint controller
 */
exports.analyzeLocation = async (req, res) => {
    try {
        const { location } = req.body;

        if (!location) {
            return res.status(400).json({ error: 'Location string is required' });
        }

        console.log(`[GeoService] Starting Scientific Deep Analysis for: ${location}`);

        // 1. Geocode
        const coords = await geocodeLocation(location);
        
        // 2. Parallel Data Fetching
        const [roadData, weatherData, elevationData] = await Promise.all([
            analyzeRoads(coords.latitude, coords.longitude, location),
            fetchWeatherData(coords.latitude, coords.longitude),
            fetchElevationProfile(coords.latitude, coords.longitude)
        ]);
        
        // 3. Hazard Detection (uses roadData items)
        const hazardData = detectHazards(roadData.raw_elements || []);

        // 4. Temporal Risk
        const temporalRisk = getTemporalRisk();

        // 5. Unified Risk Scoring (Configurable & Explainable)
        const scores = await computeRiskScore({
            roadData,
            weatherData,
            hazardData,
            elevationData,
            temporalRisk
        });

        // 7. Persistence (Mocked for stateless local MVP)
        const analysisResult = {
            location_name: location,
            coordinates: {
                latitude: coords.latitude,
                longitude: coords.longitude
            },
            road_type: roadData.road_type,
            number_of_lanes: roadData.number_of_lanes,
            intersection_density: roadData.intersection_density,
            curvature_score: roadData.curvature_estimate,
            
            weather_data: weatherData,
            weather_risk_score: scores.risk_breakdown.weather.raw,
            hazard_tags_detected: hazardData.hazard_tags_detected,
            hazard_risk_score: scores.risk_breakdown.hazard.raw,

            elevation_profile: elevationData.elevation_profile,
            slope_gradient_percentage: elevationData.slope_gradient_percentage,
            slope_score: scores.risk_breakdown.slope.raw,
            temporal_risk_score: scores.risk_breakdown.temporal.raw,

            junction_risk: scores.risk_breakdown.junction.raw,
            lighting_risk_estimate: scores.risk_breakdown.lighting.raw,
            urban_or_rural: roadData.urban_or_rural,
            
            // XAI & Calibration metadata
            overall_infrastructure_risk_score: scores.overall_infrastructure_risk_score,
            risk_category: scores.risk_category,
            risk_breakdown: scores.risk_breakdown,
            weight_version: scores.weight_version,
            risk_volatility_flag: false,

            metadata: {
                display_name: coords.display_name,
                simulated: roadData.simulated || false
            }
        };

        res.status(200).json(analysisResult);

    } catch (error) {
        console.error('[GeoController Error]:', error);
        res.status(500).json({ 
            error: 'Analysis failed', 
            message: error.message 
        });
    }
};

/**
 * Triggers weight calibration based on historical data
 */
exports.calibrateSystem = async (req, res) => {
    try {
        const result = await calibrateWeights();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


/**
 * Fetch all previous analyses
 */
exports.getAllAnalyses = async (req, res) => {
    try {
        res.status(200).json([]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * Fetch specific analysis by ID
 */
exports.getAnalysisById = async (req, res) => {
    try {
        res.status(404).json({ error: 'Not found in stateless mode' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * Health check
 */
exports.getHealth = (req, res) => {
    res.status(200).json({ status: 'OK', service: 'Geo Analysis Service - Stateless MVP' });
};
