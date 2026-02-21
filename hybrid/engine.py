def compute_hybrid_risk(ml_probability, cluster_density_score, infra_score_100):
    """
    Hybrid Risk Engine combining ML, Clustering, and Infrastructure signals.
    
    Formula:
        Final_Risk = 0.4 * (ML Probability) + 0.3 * (Cluster Density Score) + 0.3 * (Infrastructure Score)
    
    Normalizing all components to 0-100 scale before weighting.
    """
    
    # 1. Normalize ML Probability (0-1 -> 0-100)
    ml_100 = ml_probability * 100.0
    
    # 2. Normalize Cluster Density Score (Assume max density expected is ~200 per sq_km for normalization limit)
    # Clip at 1.0 multiplier
    density_norm = min(cluster_density_score / 200.0, 1.0)
    cluster_100 = density_norm * 100.0
    
    # 3. Infrastructure Score is already on 0-100 scale
    # infra_score_100
    
    # Combine
    final_risk = (0.4 * ml_100) + (0.3 * cluster_100) + (0.3 * infra_score_100)
    
    return {
        'final_risk_score': round(final_risk, 2),
        'components': {
            'ml_probability_norm': round(ml_100, 2),
            'cluster_density_norm': round(cluster_100, 2),
            'infrastructure_norm': round(infra_score_100, 2)
        }
    }
