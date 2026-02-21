# 🌍 Geo Analysis Backend Service

Production-style backend intelligence microservice for road accident hotspot analysis.

## 🚀 Features
- **Geocoding:** Converts location name to lat/lon using Nominatim.
- **Road Analysis:** Extracts highway data and intersection density via Overpass API.
- **Scoring Engine:** Weighted infrastructure risk assessment.
- **Persistence:** Stores structured results in MongoDB.

## 🛠 Tech Stack
- Node.js & Express.js
- MongoDB (Mongoose)
- Axios (External API calls)
- OpenStreetMap (Data Source)

## 📦 Installation

```bash
cd geo-service
npm install
```

## ⚙️ Configuration
Create a `.env` file in the root directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/geo-analysis
```

## 🚥 Running the Service

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

## 🔌 API Documentation

### Analyze Location
**POST** `/api/geo/analyze`

**Input:**
```json
{
  "location": "Navale Bridge, Pune, Maharashtra"
}
```

**Output:**
```json
{
  "location_name": "Navale Bridge",
  "coordinates": {
    "latitude": 18.4574,
    "longitude": 73.8508
  },
  "road_type": "motorway",
  "number_of_lanes": 4,
  "intersection_density": 2.5,
  "curvature_score": 0.4,
  "slope_score": 0.6,
  "junction_risk": 0.5,
  "urban_or_rural": "urban",
  "overall_infrastructure_risk_score": 0.72,
  "risk_category": "High",
  "created_at": "..."
}
```

### Health Check
**GET** `/api/geo/health`

### Get All Analyses
**GET** `/api/geo/all`

## 🧠 Scoring Logic
The service uses a weighted heuristic model:
- 30% Slope Risk
- 25% Curvature Risk
- 20% Intersection Density
- 15% Junction Risk
- 10% Lighting Estimate
