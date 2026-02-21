const mongoose = require('mongoose');

const CorridorAnalysisSchema = new mongoose.Schema({
    location_name: {
        type: String,
        required: true
    },
    road_name: String,
    road_type: String,
    corridor_length_km: Number,
    segment_count: Number,
    
    segments: [{
        km_marker: Number,
        segment_risk_score: Number,
        breakdown: mongoose.Schema.Types.Mixed,
        center_coords: {
            lat: Number,
            lon: Number
        }
    }],
    
    central_segment_risk: Number,
    upstream_avg_risk: Number,
    downstream_avg_risk: Number,
    max_segment_risk: Number,
    hotspot_km_marker: Number,
    risk_accumulation_flag: Boolean,
    corridor_overall_risk: Number,
    risk_category: {
        type: String,
        enum: ['Low', 'Medium', 'High']
    },
    
    metadata: mongoose.Schema.Types.Mixed
}, {
    timestamps: true
});

module.exports = mongoose.model('CorridorAnalysis', CorridorAnalysisSchema);
