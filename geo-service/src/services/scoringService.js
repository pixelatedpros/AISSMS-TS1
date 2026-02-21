const { normalize } = require('../utils/normalizer');
const { isNightTime } = require('./temporalService');
const defaultWeights = require('../config/riskWeights');
const RiskWeightConfig = require('../models/RiskWeightConfig');

/**
 * Loads weights from DB or falls back to default config
 */
const getWeights = async () => {
    try {
        const config = await RiskWeightConfig.findOne({ active: true }).sort({ createdAt: -1 });
        return config || defaultWeights;
    } catch (error) {
        console.warn('Error loading weights from DB, using defaults:', error.message);
        return defaultWeights;
    }
};

/**
 * Computes the overall infrastructure risk score with explainable breakdown
 */
const computeRiskScore = async (data) => {
    const { 
        roadData, 
        weatherData, 
        hazardData, 
        elevationData, 
        temporalRisk 
    } = data;

    const weights = await getWeights();

    // 1. Raw Scores Extraction & Normalization
    const rawScores = {
        slope: normalize(elevationData.slope_score || 0.1, 0, 1),
        curvature: normalize(roadData.curvature_estimate || 0.2, 0, 1),
        intersection_density: normalize(roadData.intersection_density / 5, 0, 1),
        junction: normalize(roadData.junction_count / 10, 0, 1),
        lighting: 0, // Calculated below
        weather: normalize(parseFloat(weatherData.weather_risk_score), 0, 1),
        hazard: normalize(parseFloat(hazardData.hazard_risk_score), 0, 1),
        temporal: normalize(temporalRisk, 0, 1)
    };

    // Special logic for lighting
    let lighting_risk = roadData.urban_or_rural === 'rural' ? 0.6 : 0.2;
    if (isNightTime() && roadData.urban_or_rural === 'rural') {
        lighting_risk = Math.min(lighting_risk * 1.5, 1);
    }
    rawScores.lighting = normalize(lighting_risk, 0, 1);

    // 2. Weighted Calculations & Contribution Breakdown
    const breakdown = {};
    let weightedSum = 0;
    
    const factors = [
        'slope', 'curvature', 'intersection_density', 'junction', 
        'lighting', 'weather', 'hazard', 'temporal'
    ];

    factors.forEach(factor => {
        const weight = weights[factor] || 0;
        const raw = rawScores[factor];
        const contribution = raw * weight;
        
        weightedSum += contribution;
        
        breakdown[factor] = {
            raw: parseFloat(raw.toFixed(3)),
            weight: weight,
            contribution: parseFloat(contribution.toFixed(3))
        };
    });

    // 2.5 Infrastructure Fallback Penalty
    // If roadData is simulated, we add a 0.1 safety margin because 
    // real-world hazards might be missing from the simulation baseline.
    if (roadData.simulated) {
        weightedSum += 0.15; // 15% baseline penalty for data uncertainty
        console.log('[Scoring] Applied data uncertainty penalty: +0.15');
    }

    // 3. Optional Logistic Smoothing
    let finalScore = weightedSum;
    if (weights.use_logistic_smoothing) {
        const k = weights.logistic_k || 5;
        const threshold = weights.logistic_threshold || 0.5;
        finalScore = 1 / (1 + Math.exp(-k * (weightedSum - threshold)));
    }

    // 4. Classification
    let risk_category = 'Low';
    if (finalScore > 0.3) risk_category = 'Medium';
    if (finalScore > 0.6) risk_category = 'High';

    return {
        overall_infrastructure_risk_score: parseFloat(finalScore.toFixed(2)),
        risk_category,
        risk_breakdown: breakdown,
        weight_version: weights.version || "v1.0",
        raw_weighted_sum: parseFloat(weightedSum.toFixed(3))
    };
};

module.exports = {
    computeRiskScore,
    getWeights
};
