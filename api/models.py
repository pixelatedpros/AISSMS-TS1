from pydantic import BaseModel, Field
from typing import Optional, Dict, Any

class RoadFeatures(BaseModel):
    # Required numeric ML features
    Speed_limit: float = Field(default=30.0, description="Speed limit in mph/kmh")
    Number_of_Vehicles: int = Field(default=1, description="Number of vehicles involved")
    Number_of_Casualties: int = Field(default=1, description="Number of casualties")
    hour: int = Field(default=12, description="Hour of the day 0-23")
    
    # Required categorical ML features (encoded as strings or ints matching dataset)
    Weather_Conditions: str = Field(default="1", description="Weather condition code")
    Light_Conditions: str = Field(default="1", description="Light condition code")
    Road_Surface_Conditions: str = Field(default="1", description="Road surface condition code")
    Urban_or_Rural_Area: str = Field(default="1", description="Urban (1) or Rural (2)")
    Junction_Detail: str = Field(default="0", description="Junction detail code")
    
    # Optional cluster data for holistic analysis
    cluster_density_score: float = Field(default=0.0, description="DBSCAN Cluster Density for the location")

    class Config:
        schema_extra = {
            "example": {
                "Speed_limit": 30.0,
                "Number_of_Vehicles": 2,
                "Number_of_Casualties": 1,
                "hour": 22,
                "Weather_Conditions": "2",
                "Light_Conditions": "4",
                "Road_Surface_Conditions": "2",
                "Urban_or_Rural_Area": "1",
                "Junction_Detail": "3",
                "cluster_density_score": 150.5
            }
        }

class AIRecommendationRequest(BaseModel):
    ml_probability: float
    infrastructure_risk_score: float
    cluster_density_score: float
    breakdown: Dict[str, float]
    input_features: Dict[str, Any]

class GeoAnalysisRequest(BaseModel):
    location: str = Field(..., description="String representing the physical location to analyze (e.g. 'Navale Bridge')")
