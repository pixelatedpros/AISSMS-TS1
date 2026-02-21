const GeoAnalysis = require('../models/GeoAnalysis');
const RiskWeightConfig = require('../models/RiskWeightConfig');
const defaultWeights = require('../config/riskWeights');

/**
 * Calibrates weights based on statistical variance of historical data
 * This helps make the weights more "discriminative"
 */
const calibrateWeights = async () => {
    try {
        const samples = await GeoAnalysis.find().limit(50);
        if (samples.length < 5) {
            throw new Error('Not enough data points for calibration (minimum 5 required)');
        }

        const factors = ['slope', 'curvature', 'intersection_density', 'junction', 'lighting', 'weather', 'hazard', 'temporal'];
        const stats = {};

        factors.forEach(f => { stats[f] = []; });

        // Extract subscores
        samples.forEach(sample => {
            if (sample.risk_breakdown) {
                factors.forEach(f => {
                    if (sample.risk_breakdown[f]) {
                        stats[f].push(sample.risk_breakdown[f].raw || 0);
                    }
                });
            }
        });

        const newWeights = {};
        let totalVariance = 0;
        const variances = {};

        factors.forEach(f => {
            const data = stats[f];
            if (data.length === 0) {
                variances[f] = 0;
                return;
            }
            const mean = data.reduce((a, b) => a + b, 0) / data.length;
            const variance = data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / data.length;
            
            // We want weights to favor features that vary - they are better discriminators
            variances[f] = variance + 0.01; // Add small epsilon to avoid zero
            totalVariance += variances[f];
        });

        // Normalize variances to sum to 1
        factors.forEach(f => {
            newWeights[f] = parseFloat((variances[f] / totalVariance).toFixed(3));
        });

        // Create new config in DB
        const newVersion = `calibrated-${Date.now()}`;
        const config = new RiskWeightConfig({
            ...newWeights,
            version: newVersion,
            active: true
        });

        // Deactivate old configs
        await RiskWeightConfig.updateMany({}, { active: false });
        await config.save();

        return {
            status: 'Success',
            new_weights: newWeights,
            version: newVersion,
            samples_used: samples.length
        };

    } catch (error) {
        console.error('Calibration Error:', error);
        throw error;
    }
};

module.exports = { calibrateWeights };
