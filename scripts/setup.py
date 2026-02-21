import os
import sys
import pandas as pd
import json

base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(base_dir)

from clustering.hotspots import get_hotspots
from models.train import train_model

def setup():
    csv_path = os.path.join(base_dir, 'AccidentsBig.csv')
    
    if not os.path.exists(csv_path):
        print("ERROR: dataset not found!")
        return
        
    print("--- 1. Precomputing Accident Hotspots ---")
    hotspots_path = os.path.join(base_dir, 'clustering', 'hotspots_cache.json')
    os.makedirs(os.path.dirname(hotspots_path), exist_ok=True)
    
    if not os.path.exists(hotspots_path):
        print("Loading massive CSV for clustering... (Using a subset for demo speed)")
        df = pd.read_csv(csv_path, nrows=50_000) # Small subset for rapid hackathon iteration
        
        hotspots = get_hotspots(df, eps_km=0.5, min_samples=10)
        
        with open(hotspots_path, 'w') as f:
            json.dump({'status': 'success', 'hotspots': hotspots}, f, indent=4)
        print(f"Hotspots cached at {hotspots_path}")
    else:
        print("Hotspots cache already exists. Skipping DBSCAN.")

    print("\n--- 2. Training ML Model ---")
    model_path = os.path.join(base_dir, 'models', 'rf_model.joblib')
    if not os.path.exists(model_path):
        train_model(csv_path)
    else:
        print("Model already trained. Skipping ML training.")
        
    print("\nSetup complete! You can run the FastAPI server.")

if __name__ == '__main__':
    setup()
