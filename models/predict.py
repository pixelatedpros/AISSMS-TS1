import os
import joblib
import pandas as pd
import numpy as np
import sys

# Append base dir
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from preprocessing.pipeline import PreprocessingPipeline

class RiskPredictor:
    def __init__(self, model_path='models/rf_model.joblib', pipeline_path='preprocessing/pipeline.joblib'):
        self.model_data = joblib.load(model_path)
        self.model = self.model_data['model']
        self.features = self.model_data['features']
        self.importances = self.model_data['importances']
        
        # Load preprocessing pipeline
        self.pipeline = PreprocessingPipeline()
        self.pipeline.load(pipeline_path)
        
    def predict_risk(self, input_features):
        """
        Predicts the accident risk severity probability and attributes importance.
        input_features: dict matching the raw feature names
        """
        df = pd.DataFrame([input_features])
        
        # We need to preprocess it exactly like training data
        processed_df = self.pipeline.preprocess(df, training=False)
        
        # Ensure all required features exist (inject dummy 0 for missing ones like latitude/longitude)
        for feature in self.features:
            if feature not in processed_df.columns:
                processed_df[feature] = 0.0
                
        # Ensure correct column order
        X = processed_df[self.features]
        
        probability = self.model.predict_proba(X)[0][1] # Probability of High Severity (Class 1)
        
        # Create an explanation by weighting feature importance by current values
        # This is a basic explanation approach for presentation
        # Real-world might use SHAP
        explanation = sorted(self.importances.items(), key=lambda x: x[1], reverse=True)[:3]
        explanation_str = f"Top risk drivers: " + ", ".join([f"{k} ({v:.2f})" for k, v in explanation])
        
        return {
            'probability': float(probability),
            'feature_importances': self.importances,
            'explanation': explanation_str
        }

# Global predictor instance (loaded eagerly by the API)
_predictor = None

def get_predictor(model_path, pipeline_path):
    global _predictor
    if _predictor is None:
        _predictor = RiskPredictor(model_path, pipeline_path)
    return _predictor
