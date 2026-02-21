def analyze_infrastructure(input_data, cluster_density_score=0.0):
    """
    Mathematical model for evaluating static road infrastructure risk score.
    
    Weights (should sum to 1.0 ideally):
        Speed Limit Risk: 0.25
        Junction Risk: 0.25
        Surface Risk: 0.15
        Lighting Risk: 0.15
        Cluster Density Score: 0.20
    """
    
    # 1. Normalize Speed Risk
    speed_limit = float(input_data.get('Speed_limit', 30))
    max_observed_speed = 70.0 # Standard UK highway assumed max
    speed_risk = min(speed_limit / max_observed_speed, 1.0)
    
    # 2. Junction Complexity Risk
    # In Dataset (pseudo values based on UK Road Stats):
    # 0 = Not at generic function
    # 1 = Roundabout
    # 2 = Mini-roundabout
    # 3 = T or staggered junction
    # 4 = Slip road
    # 5 = Crossroads
    # 6 = Multiple junction
    # We assign higher generic risk to complex ones like 3,4,5,6
    junction_risk_mapping = {
        0: 0.1,  # Straight road
        1: 0.3,  # Roundabout
        2: 0.3,  # Mini-roundabout
        3: 0.7,  # T junction
        4: 0.6,  # Slip road
        5: 0.8,  # Crossroads
        6: 0.9,  # Multiple junction
    }
    junc_key = input_data.get('Junction_Detail', 0)
    junction_risk = dict(junction_risk_mapping).get(int(junc_key), 0.5)
    
    # 3. Surface Condition Risk
    # In Dataset (pseudo mapping based on standard dataset values):
    # 1: Dry
    # 2: Wet or damp
    # 3: Snow
    # 4: Frost or ice
    # 5: Flood over 3cm deep
    surface_mapping = {
        1: 0.1,  # Dry
        2: 0.5,  # Wet
        3: 0.7,  # Snow
        4: 0.9,  # Ice
        5: 1.0   # Flood
    }
    surf_key = input_data.get('Road_Surface_Conditions', 1)
    surface_risk = dict(surface_mapping).get(int(surf_key), 0.5)
    
    # 4. Lighting Risk
    # 1: Daylight
    # 4: Darkness - lights lit
    # 5: Darkness - lights unlit
    # 6: Darkness - no lighting
    # 7: Darkness - lighting unknown
    lighting_mapping = {
        1: 0.1,  # Daylight
        4: 0.4,  # Darkness - lit
        5: 0.7,  # Darkness - unlit
        6: 0.9,  # Darkness - no lights
        7: 0.6   # Darkness - unknown
    }
    light_key = input_data.get('Light_Conditions', 1)
    lighting_risk = dict(lighting_mapping).get(int(light_key), 0.5)
    
    # 5. Cluster Density Risk
    # Suppose max density roughly 200 accidents per sq km (normalization limit)
    # Just clip at 1.0
    cluster_risk = min(cluster_density_score / 200.0, 1.0)
    
    # Weigh components
    w1, w2, w3, w4, w5 = 0.25, 0.25, 0.15, 0.15, 0.20
    
    infra_score = (
        w1 * speed_risk +
        w2 * junction_risk +
        w3 * surface_risk +
        w4 * lighting_risk +
        w5 * cluster_risk
    )
    
    # Convert directly to 0-100 scale
    infra_100 = infra_score * 100.0
    
    # Return detailed breakdown
    return {
        'infrastructure_risk_score': round(infra_100, 2),
        'breakdown': {
            'speed_risk_norm': round(speed_risk, 2),
            'junction_risk_norm': round(junction_risk, 2),
            'surface_risk_norm': round(surface_risk, 2),
            'lighting_risk_norm': round(lighting_risk, 2),
            'cluster_density_risk_norm': round(cluster_risk, 2)
        }
    }
