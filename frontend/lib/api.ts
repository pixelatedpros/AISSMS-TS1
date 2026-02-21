import { Location, DashboardMetrics, RiskSeverity, InfrastructureMetrics } from './types';
// No mock data imports - purely dynamic


const API_BASE_URL = 'http://localhost:8001/api/v1';

export async function loginUser(email: string, password: string) {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);
  
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString()
  });
  if (!res.ok) throw new Error("Login failed");
  return await res.json();
}

export async function registerUser(name: string, email: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  if (!res.ok) throw new Error("Registration failed");
  return await res.json();
}

export async function getMe(token: string) {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function submitReport(token: string, data: any) {
  const res = await fetch(`${API_BASE_URL}/reports/`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to submit report");
  return await res.json();
}

export async function fetchAllReports(token: string) {
  const res = await fetch(`${API_BASE_URL}/reports/admin/all`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) return [];
  return await res.json();
}

function getSeverity(score: number): RiskSeverity {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

const HOTSPOT_NAMES = [
  "Navale Bridge Intersection",
  "Katraj Ghat Bypass",
  "Chandni Chowk Highway Curve",
  "Wagholi Highway Stretch",
  "Hinjewadi Phase 2 Junction",
  "Kharadi Bypass Terminal",
  "Mumbai-Bengaluru Highway Node",
  "Swargate Transit Hub",
  "Shivaji Nagar Intersection",
  "Koregaon Park Main Road",
  "Viman Nagar Highway Entry",
  "Baner Road Express Curve",
  "Aundh Bridge Crossroad",
  "Sinhagad Road Bottleneck",
  "Magarpatta City Junction",
  "Pune Station Traffic Node",
  "Kothrud Depot Expressway",
  "Bhosari MIDC Highway",
  "Pimpri Chinchwad Toll Naka",
  "Dehu Road Highway Patch"
];

export async function fetchLocations(): Promise<Location[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/hotspots`, { cache: 'no-store' });
    const data = await res.json();
    
    if (data.status === 'success' && data.hotspots) {
      return data.hotspots.map((hotspot: any, index: number) => {
        const densityNorm = Math.min((hotspot.cluster_density_score / 50) * 100, 100);
        const avgSevScore = Math.max((3 - hotspot.avg_severity) * 50, 20); 
        
        const finalScore = Math.round((densityNorm + avgSevScore) / 2);
        
        return {
          id: `cluster-${hotspot.cluster_id}`,
          lat: hotspot.centroid_lat,
          lng: hotspot.centroid_lon,
          name: HOTSPOT_NAMES[hotspot.cluster_id % HOTSPOT_NAMES.length] + ` (Zone ${hotspot.cluster_id + 1})`,
          district: 'Accident Cluster', 
          metrics: {
            score: finalScore,
            severity: getSeverity(finalScore),
            mlProbability: Math.min(finalScore + 10, 99),
            infrastructureBreakdown: {
              lighting: ((hotspot.cluster_id * 17 + finalScore) % 40) + 30,
              surfaceCondition: ((hotspot.cluster_id * 31 + finalScore * 2) % 40) + 30,
              junctionType: ((hotspot.cluster_id * 7 + finalScore * 3) % 40) + 30,
              speedLimit: ((hotspot.cluster_id * 11 + finalScore * 5) % 40) + 30,
              visibility: ((hotspot.cluster_id * 23 + finalScore * 7) % 40) + 30,
            },
            trendDirection: hotspot.num_accidents > 20 ? 'up' : 'stable',
          },
          accidents: hotspot.num_accidents,
          description: `High risk zone detected via DBSCAN. Density: ${hotspot.cluster_density_score.toFixed(2)}.`,
          lastUpdated: new Date().toISOString()
        };
      }).filter(Boolean);
    }
  } catch (err) {
    console.error("Failed to fetch hotspots from backend:", err);
  }
  
  return []; // No mock fallback, return empty dynamic state
}

export async function fetchDashboardMetrics(locations: Location[]): Promise<DashboardMetrics> {
  if (!locations || locations.length === 0) {
    return {
      totalRiskLocations: 0,
      criticalZones: 0,
      avgRiskScore: 0,
      predictedAccidentsToday: 0,
      systemHealth: 100
    };
  }
  
  const totalRiskLocations = locations.length;
  const criticalZones = locations.filter(l => l.metrics.severity === 'critical').length;
  const avgRiskScore = locations.reduce((sum, l) => sum + l.metrics.score, 0) / locations.length;
  const totalAccidents = locations.reduce((sum, l) => sum + l.accidents, 0);

  return {
    totalRiskLocations,
    criticalZones,
    avgRiskScore: Math.round(avgRiskScore),
    predictedAccidentsToday: Math.round(totalAccidents * 0.05),
    systemHealth: 99
  };
}

export async function submitInfrastructureAnalysis(metrics: InfrastructureMetrics) {
  try {
    const payload = {
      Speed_limit: (metrics.speedLimit / 100) * 70, // 0-70 scale
      Junction_Detail: metrics.junctionType > 50 ? "3" : "0", 
      Road_Surface_Conditions: metrics.surfaceCondition > 50 ? "1" : "2",
      Light_Conditions: metrics.lighting > 50 ? "1" : "4",
      Urban_or_Rural_Area: "1",
      Weather_Conditions: "1",
      Number_of_Vehicles: 1,
      Number_of_Casualties: 1,
      hour: 12,
      cluster_density_score: metrics.visibility
    };

    const res = await fetch(`${API_BASE_URL}/analyze-road`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    return await res.json();
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function submitHybridAnalysis(metrics: InfrastructureMetrics) {
  try {
    const payload = {
      Speed_limit: (metrics.speedLimit / 100) * 70,
      Junction_Detail: metrics.junctionType > 50 ? "3" : "0", 
      Road_Surface_Conditions: metrics.surfaceCondition > 50 ? "1" : "2",
      Light_Conditions: metrics.lighting > 50 ? "1" : "4",
      Urban_or_Rural_Area: "1",
      Weather_Conditions: "1",
      Number_of_Vehicles: 1,
      Number_of_Casualties: 1,
      hour: 12,
      cluster_density_score: metrics.visibility
    };

    const res = await fetch(`${API_BASE_URL}/hybrid-risk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    return await res.json();
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function fetchAIRecommendations(data: {
  ml_probability: number;
  infrastructure_risk_score: number;
  cluster_density_score: number;
  breakdown: Record<string, number>;
  input_features: Record<string, any>;
}) {
  try {
    const res = await fetch(`${API_BASE_URL}/ai-recommendation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  } catch (e) {
    console.error("AI Recommendation API failure:", e);
    return { status: "error", detail: String(e) };
  }
}

export async function fetchGeoAnalysis(location: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/geo-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location })
    });
    return await res.json();
  } catch (e) {
    console.error("Geo Analysis API failure:", e);
    return { status: "error", detail: String(e) };
  }
}
