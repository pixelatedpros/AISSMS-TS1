import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN

def get_hotspots(df, eps_km=0.5, min_samples=100):
    """
    Detects high-risk accident hotspots using DBSCAN.
    
    eps_km: Search radius in kilometers. We use 0.5km to find tight hotspots.
    min_samples: Minimum number of accidents to form a cluster.
    """
    # Sample down if dataset is extremely large to avoid memory errors, or just use full
    # For a scalable approach with millions of rows, we might sample or use a smaller eps
    
    # We only care about rows with valid lat/lon
    df_coords = df.dropna(subset=['latitude', 'longitude']).copy()
    
    if len(df_coords) == 0:
        return []

    coords = df_coords[['latitude', 'longitude']].values
    
    # Haversine distance setup
    # Earth radius in KM
    kms_per_radian = 6371.0088
    epsilon = eps_km / kms_per_radian
    
    # Convert parameters to radians
    coords_rad = np.radians(coords)
    
    print(f"Running DBSCAN clustering on {len(coords_rad)} records...")
    db = DBSCAN(eps=epsilon, min_samples=min_samples, algorithm='ball_tree', metric='haversine')
    df_coords['cluster_id'] = db.fit_predict(coords_rad)
    
    # Filter out noise points (-1)
    clusters = df_coords[df_coords['cluster_id'] != -1]
    print(f"Found {clusters['cluster_id'].nunique()} hotspots.")
    
    hotspots = []
    
    for cluster_id, group in clusters.groupby('cluster_id'):
        center_lat = group['latitude'].mean()
        center_lon = group['longitude'].mean()
        num_accidents = len(group)
        
        # Calculate cluster density score based on number of accidents in the epsilon area
        area = np.pi * (eps_km ** 2)
        density = num_accidents / area
        
        # Calculate average severity (if severity is in [1, 2, 3])
        # In UK dataset, 1 is Fatal, 2 is Serious, 3 is Slight
        # We can map it to: lower values mean more severe.
        avg_severity = group['Accident_Severity'].mean() if 'Accident_Severity' in group else 0
        
        hotspots.append({
            'cluster_id': int(cluster_id),
            'centroid_lat': float(center_lat),
            'centroid_lon': float(center_lon),
            'num_accidents': int(num_accidents),
            'avg_severity': float(avg_severity),
            'cluster_density_score': float(density)
        })
        
    return hotspots

