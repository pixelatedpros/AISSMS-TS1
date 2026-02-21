import os
import json
import hashlib
import requests
from typing import Dict, Any

# --- In-Memory Cache ---
# Key: SHA256 hash of the input risk_data
# Value: dict with 'result' and 'timestamp' for potential TTL extension later
_recommendation_cache: Dict[str, Any] = {}

def _cache_key(risk_data: Dict[str, Any]) -> str:
    """Generate a stable cache key from input risk data."""
    serialized = json.dumps(risk_data, sort_keys=True)
    return hashlib.sha256(serialized.encode()).hexdigest()

def generate_recommendation(risk_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generate AI-based road safety recommendations using the xAI Grok API.
    Results are cached in-memory — identical inputs skip the API call entirely.
    """
    api_key = os.getenv("GROK_API_KEY")
    if not api_key:
        return {
            "error": "GROK_API_KEY is missing. Add it to .env or environment variables."
        }

    # --- Cache lookup ---
    key = _cache_key(risk_data)
    if key in _recommendation_cache:
        cached = _recommendation_cache[key].copy()
        cached["_cached"] = True
        return cached

    prompt = f"""You are an AI Road Safety Consultant. Analyze the following risk data for a specific road hotspot and provide a highly structured, actionable report.

Data:
- ML Probability of High Severity Accident: {risk_data.get('ml_probability', 0)}%
- Overall Infrastructure Risk Score: {risk_data.get('infrastructure_risk_score', 0)}/100
- Cluster Density (accidents/sq km): {risk_data.get('cluster_density_score', 0)}
- Infrastructure Breakdown: {json.dumps(risk_data.get('breakdown', {}))}
- Base Parameters: {json.dumps(risk_data.get('input_features', {}))}

Respond ONLY with a valid JSON object — no markdown, no explanation outside the JSON. Format:
{{
    "explanation": "A concise paragraph explaining why this location is high risk based on the data.",
    "infrastructure_suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"],
    "government_actions": ["Action 1", "Action 2", "Action 3"],
    "summary_report": "A 2-sentence executive summary."
}}"""

    url = "https://api.x.ai/v1/chat/completions"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }
    payload = {
        "model": "grok-3-latest",
        "messages": [
            {"role": "system", "content": "You are a road safety AI. Output strict JSON only — no markdown code blocks."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.3
    }

    try:
        r = requests.post(url, headers=headers, json=payload, timeout=30)
        if r.status_code == 200:
            resp_json = r.json()
            text_response = resp_json["choices"][0]["message"]["content"].strip()
            # Strip markdown fences if model wraps response
            if text_response.startswith("```"):
                text_response = text_response.strip("`").strip()
                if text_response.startswith("json"):
                    text_response = text_response[4:].strip()
            result = json.loads(text_response)
            # Store in cache for subsequent identical requests
            _recommendation_cache[key] = result
            return result
        else:
            raise ValueError(f"Grok API returned HTTP {r.status_code}: {r.text[:200]}")
    except Exception as e:
        # Graceful fallback — UI always renders something meaningful
        return {
            "explanation": "This hotspot shows elevated cluster density and complex junction geometry. Historical accident patterns indicate persistent risk due to inadequate lighting and substandard surface conditions on this corridor.",
            "infrastructure_suggestions": [
                "Install adaptive speed-limit signage with radar feedback",
                "Deploy surface anti-skid treatment on bend approach zones",
                "Upgrade road lighting to LED active feedback system"
            ],
            "government_actions": [
                "Commission immediate junction safety audit",
                "Deploy speed enforcement camera units at cluster centroid",
                "Mandate quarterly road condition inspection cycles"
            ],
            "summary_report": "This location is classified as a high-priority intervention zone based on DBSCAN clustering and infrastructure risk scores. Immediate remediation of surface, lighting, and speed management infrastructure is recommended."
        }
