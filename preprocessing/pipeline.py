import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
import joblib
import os

class PreprocessingPipeline:
    def __init__(self):
        self.scaler = StandardScaler()
        self.label_encoders = {}
        # Keep track of fit state
        self.is_fit = False
        
    def preprocess(self, df, training=True):
        df = df.copy()
        
        # Remove null latitude/longitude if they exist
        if 'latitude' in df.columns and 'longitude' in df.columns:
            df = df.dropna(subset=['latitude', 'longitude'])
        
        # Convert Date to datetime if it exists
        if 'Date' in df.columns:
            df['Date'] = pd.to_datetime(df['Date'], format='%d-%m-%Y', errors='coerce')
            df['day_of_week'] = df['Date'].dt.dayofweek
            df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
        else:
            df['day_of_week'] = 0
            df['is_weekend'] = 0
            
        # Extract hour from Time
        if 'Time' in df.columns:
            df['hour'] = pd.to_datetime(df['Time'], format='%H:%M', errors='coerce').dt.hour
            df['hour'] = df['hour'].fillna(12) # fill with noon
        elif 'hour' not in df.columns:
            df['hour'] = 12
            
        df['is_night'] = ((df['hour'] >= 18) | (df['hour'] <= 6)).astype(int)
        
        # Encoding categorical variables
        categorical_cols = [
            'Weather_Conditions', 'Light_Conditions', 
            'Road_Surface_Conditions', 'Urban_or_Rural_Area', 
            'Junction_Detail'
        ]
        
        for col in categorical_cols:
            if col in df.columns:
                if training:
                    le = LabelEncoder()
                    df[col] = le.fit_transform(df[col].astype(str))
                    self.label_encoders[col] = le
                else:
                    if col in self.label_encoders:
                        le = self.label_encoders[col]
                        le_dict = dict(zip(le.classes_, le.transform(le.classes_)))
                        df[col] = df[col].astype(str).map(le_dict).fillna(0).astype(int)
                    else:
                        df[col] = 0
                        
        # Target variable mapping if training
        if 'Accident_Severity' in df.columns:
            # 1: Fatal, 2: Serious, 3: Slight
            # Create Binary classification: High severity (1, 2) -> 1, Low (3) -> 0
            df['High_Severity'] = df['Accident_Severity'].apply(lambda x: 1 if x in [1, 2] else 0)
            
        # Normalize numerical columns
        numerical_cols = ['Speed_limit', 'Number_of_Vehicles', 'Number_of_Casualties', 'hour']
        # Intersect with dataset columns
        num_cols_present = [c for c in numerical_cols if c in df.columns]
        
        if len(num_cols_present) > 0:
            if training:
                df[num_cols_present] = self.scaler.fit_transform(df[num_cols_present])
                self.is_fit = True
            else:
                if self.is_fit:
                    df[num_cols_present] = self.scaler.transform(df[num_cols_present])
                    
        return df

    def save(self, filepath):
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        joblib.dump({
            'scaler': self.scaler, 
            'label_encoders': self.label_encoders,
            'is_fit': self.is_fit
        }, filepath)
        
    def load(self, filepath):
        if os.path.exists(filepath):
            data = joblib.load(filepath)
            self.scaler = data['scaler']
            self.label_encoders = data['label_encoders']
            self.is_fit = data.get('is_fit', True)
        else:
            print(f"File {filepath} not found. Pipeline not loaded.")
