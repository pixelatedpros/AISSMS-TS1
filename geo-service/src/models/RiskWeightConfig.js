const mongoose = require('mongoose');

const RiskWeightConfigSchema = new mongoose.Schema({
    slope: { type: Number, default: 0.2 },
    curvature: { type: Number, default: 0.15 },
    intersection_density: { type: Number, default: 0.15 },
    junction: { type: Number, default: 0.1 },
    lighting: { type: Number, default: 0.1 },
    weather: { type: Number, default: 0.15 },
    hazard: { type: Number, default: 0.1 },
    temporal: { type: Number, default: 0.05 },
    
    use_logistic_smoothing: { type: Boolean, default: true },
    version: { type: String, default: "v2.1" },
    active: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model('RiskWeightConfig', RiskWeightConfigSchema);
