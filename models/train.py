import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score, classification_report
import joblib
import os
import sys

# To run script directly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from preprocessing.pipeline import PreprocessingPipeline

FEATURES = [
    'Speed_limit', 
    'Weather_Conditions', 
    'Light_Conditions', 
    'Road_Surface_Conditions', 
    'Urban_or_Rural_Area', 
    'Junction_Detail', 
    'hour', 
    'Number_of_Vehicles', 
    'Number_of_Casualties'
]
TARGET = 'High_Severity'

def train_model(csv_path, model_path='models/rf_model.joblib', pipeline_path='preprocessing/pipeline.joblib'):
    """
    Trains a predictive model for accident risk.
    """
    # Load dataset
    chunksize = 100_000 # Memory-friendly reading
    df = pd.read_csv(csv_path, nrows=200_000) # Training on a subset (200k) for Hackathon speed
    print(f"Loaded {len(df)} records for training.")
    
    # Preprocess
    print("Preprocessing data...")
    pipeline = PreprocessingPipeline()
    processed_df = pipeline.preprocess(df, training=True)
    
    # Drop rows where target didn't get mapped (in case there's missing target)
    processed_df = processed_df.dropna(subset=[TARGET])
    
    # Keep only relevant columns
    X = processed_df[FEATURES]
    y = processed_df[TARGET]
    
    print("Class distribution:\n", y.value_counts())
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    print("Training Random Forest Classifier...")
    model = RandomForestClassifier(n_estimators=100, max_depth=10, n_jobs=-1, random_state=42, class_weight='balanced')
    model.fit(X_train, y_train)
    
    # Evaluation
    print("Evaluating model...")
    y_pred_proba = model.predict_proba(X_test)[:, 1]
    roc_auc = roc_auc_score(y_test, y_pred_proba)
    print(f"ROC-AUC Score: {roc_auc:.4f}")
    
    y_pred = model.predict(X_test)
    print("Classification Report:\n", classification_report(y_test, y_pred))
    
    # Feature importances
    importances = model.feature_importances_
    for feat, imp in zip(FEATURES, importances):
        print(f"  {feat}: {imp:.4f}")
        
    # Save model and pipeline
    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    joblib.dump({
        'model': model, 
        'features': FEATURES,
        'importances': dict(zip(FEATURES, importances))
    }, model_path)
    
    pipeline.save(pipeline_path)
    print(f"Model saved to {model_path} and Pipeline saved to {pipeline_path}")
    
if __name__ == '__main__':
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    csv_path = os.path.join(base_dir, 'AccidentsBig.csv')
    train_model(csv_path, 
                model_path=os.path.join(base_dir, 'models', 'rf_model.joblib'),
                pipeline_path=os.path.join(base_dir, 'preprocessing', 'pipeline.joblib'))
