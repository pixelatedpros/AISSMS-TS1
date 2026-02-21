const mongoose = require('mongoose');

const GeoAnalysisSchema = new mongoose.Schema({
    location_name: {
        type: String,
        required: true
    },
    coordinates: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true }
    },
    road_type: String,
    number_of_lanes: Number,
    intersection_density: Number,
    curvature_score: Number,
    
    // Phase 1 Additions
    weather_data: {
        precipitation: Number,
        wind_speed: Number,
        weather_code: Number,
        condition: String
    },
    weather_risk_score: Number,
    hazard_tags_detected: [String],
    hazard_risk_score: Number,
    
    // Phase 2 Additions
    elevation_profile: [{
        lat: Number,
        lon: Number,
        elevation: Number
    }],
    slope_gradient_percentage: Number,
    slope_score: Number,
    
    temporal_risk_score: Number,
    
    junction_risk: Number,
    lighting_risk_estimate: Number,
    urban_or_rural: String,
    
    risk_breakdown: {
        type: mongoose.Schema.Types.Mixed
    },
    weight_version: String,
    risk_volatility_flag: {
        type: Boolean,
        default: false
    },
    
    overall_infrastructure_risk_score: Number,
    risk_category: {
        type: String,
        enum: ['Low', 'Medium', 'High']
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('GeoAnalysis', GeoAnalysisSchema);
