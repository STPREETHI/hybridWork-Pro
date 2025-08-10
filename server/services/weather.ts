import axios from 'axios';

interface WeatherData {
  temperature: number;
  description: string;
  condition: string;
  humidity: number;
  windSpeed: number;
}

// City coordinates for Open Meteo API
const CITY_COORDINATES: { [key: string]: { lat: number; lon: number } } = {
  'london': { lat: 51.5074, lon: -0.1278 },
  'new york': { lat: 40.7128, lon: -74.0060 },
  'paris': { lat: 48.8566, lon: 2.3522 },
  'tokyo': { lat: 35.6762, lon: 139.6503 },
  'sydney': { lat: -33.8688, lon: 151.2093 },
  'berlin': { lat: 52.5200, lon: 13.4050 },
  'toronto': { lat: 43.6532, lon: -79.3832 },
  'mumbai': { lat: 19.0760, lon: 72.8777 },
  'dublin': { lat: 53.3498, lon: -6.2603 },
  'default': { lat: 51.5074, lon: -0.1278 } // London as default
};

export class WeatherService {
  private baseUrl = 'https://api.open-meteo.com/v1/forecast';

  private getCoordinates(city: string): { lat: number; lon: number } {
    const cityKey = city.toLowerCase();
    return CITY_COORDINATES[cityKey] || CITY_COORDINATES['default'];
  }

  private mapWeatherCode(code: number): { condition: string; description: string } {
    // WMO Weather interpretation codes
    if (code === 0) return { condition: 'clear', description: 'clear sky' };
    if (code <= 3) return { condition: 'clouds', description: 'partly cloudy' };
    if (code <= 48) return { condition: 'fog', description: 'foggy' };
    if (code <= 57) return { condition: 'drizzle', description: 'light drizzle' };
    if (code <= 67) return { condition: 'rain', description: 'light rain' };
    if (code <= 77) return { condition: 'snow', description: 'light snow' };
    if (code <= 82) return { condition: 'rain', description: 'heavy rain' };
    if (code <= 86) return { condition: 'snow', description: 'heavy snow' };
    if (code <= 99) return { condition: 'thunderstorm', description: 'thunderstorm' };
    return { condition: 'clear', description: 'clear sky' };
  }

  async getCurrentWeather(city: string = 'London'): Promise<WeatherData> {
    try {
      const { lat, lon } = this.getCoordinates(city);
      
      const response = await axios.get(this.baseUrl, {
        params: {
          latitude: lat,
          longitude: lon,
          current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
          timezone: 'auto'
        }
      });

      const current = response.data.current;
      const { condition, description } = this.mapWeatherCode(current.weather_code);

      return {
        temperature: Math.round(current.temperature_2m),
        condition,
        description,
        humidity: Math.round(current.relative_humidity_2m),
        windSpeed: Math.round(current.wind_speed_10m),
      };
    } catch (error) {
      console.error('Weather API error:', error);
      // Fallback to demo data if API fails
      return this.getFallbackWeather(city);
    }
  }

  private getFallbackWeather(city: string): WeatherData {
    const date = new Date();
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
    const seasonalTemp = 15 + 10 * Math.sin((dayOfYear - 80) * 2 * Math.PI / 365);
    const cityHash = city.split('').reduce((hash, char) => hash + char.charCodeAt(0), 0);
    const temperature = Math.round(seasonalTemp + (cityHash % 10 - 5));
    
    return {
      temperature,
      condition: 'clouds',
      description: 'partly cloudy',
      humidity: 65,
      windSpeed: 5,
    };
  }

  async getWeatherForecast(city: string = 'London', days: number = 5) {
    try {
      const { lat, lon } = this.getCoordinates(city);
      
      const response = await axios.get(this.baseUrl, {
        params: {
          latitude: lat,
          longitude: lon,
          daily: 'temperature_2m_max,temperature_2m_min,weather_code',
          timezone: 'auto',
          forecast_days: days
        }
      });

      const daily = response.data.daily;
      const forecast = [];

      for (let i = 0; i < days; i++) {
        const { condition, description } = this.mapWeatherCode(daily.weather_code[i]);
        forecast.push({
          date: daily.time[i],
          temperature: Math.round(daily.temperature_2m_max[i]),
          description,
          condition,
        });
      }

      return forecast;
    } catch (error) {
      console.error('Weather forecast API error:', error);
      return [];
    }
  }

  generateWeatherRecommendation(weatherData: WeatherData) {
    const { temperature, condition } = weatherData;
    
    let recommendation = 'hybrid';
    let reasoning = 'Moderate weather conditions allow for flexible work arrangement.';
    let confidence = 70;
    
    if (condition.includes('rain') || condition.includes('thunderstorm')) {
      recommendation = 'wfh';
      reasoning = 'Poor weather conditions suggest working from home to avoid difficult commute.';
      confidence = 90;
    } else if (condition.includes('snow')) {
      recommendation = 'wfh';
      reasoning = 'Snow conditions make commuting challenging, working from home is safer.';
      confidence = 95;
    } else if (temperature >= 18 && temperature <= 25 && condition === 'clear') {
      recommendation = 'office';
      reasoning = 'Excellent weather conditions are perfect for commuting to the office.';
      confidence = 85;
    } else if (temperature < 0 || temperature > 35) {
      recommendation = 'wfh';
      reasoning = 'Extreme temperatures make working from home more comfortable.';
      confidence = 88;
    } else if (temperature >= 10 && temperature <= 20 && condition === 'clouds') {
      recommendation = 'office';
      reasoning = 'Mild weather with clouds is comfortable for office commute.';
      confidence = 75;
    }
    
    return {
      recommendation,
      reasoning,
      confidence,
      factors: {
        temperature: temperature >= 15 && temperature <= 25 ? 'optimal' : 
                    temperature < 5 || temperature > 30 ? 'extreme' : 'moderate',
        conditions: condition.includes('rain') || condition.includes('snow') ? 'poor' : 'good',
        commute: condition.includes('rain') || condition.includes('snow') || 
                temperature < 0 || temperature > 35 ? 'difficult' : 'easy'
      }
    };
  }
}