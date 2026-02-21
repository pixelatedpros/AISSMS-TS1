export type RiskSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface InfrastructureMetrics {
  lighting: number; // 0-100
  surfaceCondition: number; // 0-100
  junctionType: number; // 0-100
  speedLimit: number; // 0-100
  visibility: number; // 0-100
}

export interface RiskMetrics {
  score: number; // 0-100
  severity: RiskSeverity;
  mlProbability: number; // 0-100
  infrastructureBreakdown: InfrastructureMetrics;
  trendDirection: 'up' | 'down' | 'stable';
}

export interface Location {
  id: string;
  lat: number;
  lng: number;
  name: string;
  district: string;
  metrics: RiskMetrics;
  accidents: number;
  description: string;
  lastUpdated: string;
}

export interface AccidentTrend {
  date: string;
  count: number;
  severity: number; // average severity
  weatherConditions?: string;
}

export interface SeverityDistribution {
  severity: RiskSeverity;
  count: number;
  percentage: number;
}

export interface WeatherImpact {
  condition: string;
  riskIncrease: number; // percentage
  accidentCount: number;
}

export interface JunctionRisk {
  junctionId: string;
  name: string;
  riskScore: number;
  accidentCount: number;
  infrastructureIssues: string[];
}

export interface ClusterData {
  rank: number;
  area: string;
  density: number;
  riskScore: number;
  accidentCount: number;
}

export interface DashboardMetrics {
  totalRiskLocations: number;
  criticalZones: number;
  avgRiskScore: number;
  predictedAccidentsToday: number;
  systemHealth: number; // percentage
}

export interface AIInsight {
  title: string;
  explanation: string;
  confidence: number; // 0-100
  actions: string[];
  relatedFactors: string[];
}
