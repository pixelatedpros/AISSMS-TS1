import os
import json
import requests
from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any

from models.predict import get_predictor
from infrastructure.analyzer import analyze_infrastructure
from hybrid.engine import compute_hybrid_risk
from utils.openai_agent import generate_recommendation
from api.models import RoadFeatures, AIRecommendationRequest, GeoAnalysisRequest

router = APIRouter()


# Standard dataset source for DBSCAN clusters
HOTSPOTS_DATA = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 
    'clustering', 
    'hotspots_cache.json'
)

@router.get("/health", summary="Health Check")
def health_check():
    return {"status": "ok", "message": "AI-Powered Road Accident Risk API is running"}

@router.get("/hotspots", summary="Get Accident Hotspots")
def get_hotspots_route():
    """
    Returns DBSCAN clusters indicating accident hotspots filtered for the active region.
    """
    if os.path.exists(HOTSPOTS_DATA):
        with open(HOTSPOTS_DATA, 'r') as f:
            data = json.load(f)
            
        # Standardize coordinate filtering via backend (India boundaries)
        filtered_hotspots = []
        for h in data.get('hotspots', []):
            lat = h.get('centroid_lat', 0)
            lon = h.get('centroid_lon', 0)
            if 8.0 <= lat <= 37.6 and 68.7 <= lon <= 97.25:
                filtered_hotspots.append(h)
                
        return {"status": "success", "hotspots": filtered_hotspots}
    else:
        raise HTTPException(
            status_code=503, 
            detail="Hotspots cluster dataset unavailable."
        )

@router.post("/predict-risk", summary="ML Risk Prediction")
def predict_risk_route(data: RoadFeatures):
    """
    Predict probability of high-severity accident using Random Forest.
    """
    predictor = get_predictor(
        model_path=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'rf_model.joblib'),
        pipeline_path=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'preprocessing', 'pipeline.joblib')
    )
    
    input_dict = data.dict()
    # Remove metadata
    ML_features = {k: v for k, v in input_dict.items() if k != 'cluster_density_score'}
    
    try:
        prediction = predictor.predict_risk(ML_features)
        return {"status": "success", "data": prediction}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze-road", summary="Infrastructure Risk Mathematical Model")
def analyze_road_route(data: RoadFeatures):
    """
    Calculate the static infrastructure risk score (0-100).
    """
    input_dict = data.dict()
    infra_analysis = analyze_infrastructure(
        input_data=input_dict,
        cluster_density_score=input_dict.get('cluster_density_score', 0.0)
    )
    return {"status": "success", "data": infra_analysis}

@router.post("/hybrid-risk", summary="Unified Hybrid Risk Engine")
def hybrid_risk_route(data: RoadFeatures):
    """
    Combines ML prediction, Infrastructure analyzer, and Clustering output.
    """
    # 1. ML
    predictor = get_predictor(
        model_path=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'rf_model.joblib'),
        pipeline_path=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'preprocessing', 'pipeline.joblib')
    )
    input_dict = data.dict()
    ML_features = {k: v for k, v in input_dict.items() if k != 'cluster_density_score'}
    
    try:
        prediction = predictor.predict_risk(ML_features)
        ml_prob = prediction['probability']
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"ML Predictor Error: {str(e)}")
        
    # 2. Infrastructure
    infra_result = analyze_infrastructure(
        input_data=input_dict,
        cluster_density_score=input_dict.get('cluster_density_score', 0.0)
    )
    infra_score = infra_result['infrastructure_risk_score']
    
    # 3. Hybrid Engine
    hybrid_result = compute_hybrid_risk(
        ml_probability=ml_prob,
        cluster_density_score=input_dict.get('cluster_density_score', 0.0),
        infra_score_100=infra_score
    )
    
    return {
        "status": "success", 
        "data": {
            "hybrid_risk": hybrid_result,
            "ml_insight": prediction['explanation'],
            "infra_breakdown": infra_result['breakdown']
        }
    }

@router.post("/ai-recommendation", summary="Explainable AI Report")
def ai_recommendation_route(req: AIRecommendationRequest):
    """
    Takes risk factors and generates an LLM-based improvement report.
    """
    request_data = {
        'ml_probability': req.ml_probability * 100,  # to percentage
        'infrastructure_risk_score': req.infrastructure_risk_score,
        'cluster_density_score': req.cluster_density_score,
        'breakdown': req.breakdown,
        'input_features': req.input_features
    }
    
    report = generate_recommendation(request_data)
    # Even if there's an error key, return it gracefully — don't 500
    if "error" in report:
        return {"status": "degraded", "data": report}
        
    return {"status": "success", "data": report}

@router.post("/geo-analyze", summary="Geo Service Microservice Proxy")
def geo_analyze_route(req: GeoAnalysisRequest):
    """
    Proxies to the NodeJS Geo-service to hit OpenStreetMap/Overpass API 
    and perform geospatial analysis.
    """
    try:
        # Assuming the Geo-service runs locally on port 5000 in dev
        geo_service_url = "http://localhost:5000/api/geo/analyze"
        res = requests.post(geo_service_url, json={"location": req.location}, timeout=45)
        
        if res.status_code == 200:
            return {"status": "success", "data": res.json()}
        else:
            raise HTTPException(status_code=res.status_code, detail=res.text)
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=503, detail=f"Geo-Service unreachable: {str(e)}. Make sure 'geo-service' is running on port 5000.")
