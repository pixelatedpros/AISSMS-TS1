const axios = require('axios');

/**
 * Fetches current weather data using Open-Meteo API
 * @param {number} lat 
 * @param {number} lon 
 * @returns {Promise<Object>}
 */
const fetchWeatherData = async (lat, lon) => {
    try {
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: lat,
                longitude: lon,
                current: 'precipitation,wind_speed_10m,weather_code',
                forecast_days: 1
            }
        });

        const current = response.data.current;
        
        // Calculate Weather Risk Score (0-1)
        let weather_risk_score = 0.05; // Baseline
        
        // Precipitation Impact
        if (current.precipitation > 0) {
            weather_risk_score += Math.min(current.precipitation / 10, 0.3); // Heavy rain increases risk
        }
        
        // Wind Speed Impact
        if (current.wind_speed_10m > 30) {
            weather_risk_score += 0.2;
        }

        // Weather Code Impact (WMO codes)
        // 51-67: Rain/Drizzle, 71-77: Snow, 80-82: Showers, 95-99: Thunderstorm
        if (current.weather_code >= 95) {
            weather_risk_score += 0.4;
        } else if (current.weather_code >= 51) {
            weather_risk_score += 0.2;
        }

        return {
            precipitation: current.precipitation,
            wind_speed: current.wind_speed_10m,
            weather_code: current.weather_code,
            weather_risk_score: Math.min(weather_risk_score, 1).toFixed(2)
        };
    } catch (error) {
        console.warn('Weather API Error, using baseline:', error.message);
        return {
            precipitation: 0,
            wind_speed: 0,
            weather_code: 0,
            weather_risk_score: 0.05
        };
    }
};

module.exports = { fetchWeatherData };
