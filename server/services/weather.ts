import axios from 'axios';

interface WeatherData {
  temperature: number;
  description: string;
  condition: string;
  humidity: number;
  windSpeed: number;
}

export class WeatherService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5';

  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY || 'demo_key';
  }

  async getCurrentWeather(city: string = 'London'): Promise<WeatherData> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/weather?q=${city}&appid=${this.apiKey}&units=metric`
      );

      const data = response.data;
      return {
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        condition: data.weather[0].main.toLowerCase(),
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
      };
    } catch (error) {
      console.error('Weather API error:', error);
      // Return default values if API fails
      return {
        temperature: 22,
        description: 'clear sky',
        condition: 'clear',
        humidity: 65,
        windSpeed: 5,
      };
    }
  }

  async getWeatherForecast(city: string = 'London', days: number = 5) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/forecast?q=${city}&appid=${this.apiKey}&units=metric&cnt=${days * 8}`
      );

      return response.data.list.map((item: any) => ({
        date: item.dt_txt,
        temperature: Math.round(item.main.temp),
        description: item.weather[0].description,
        condition: item.weather[0].main.toLowerCase(),
      }));
    } catch (error) {
      console.error('Weather forecast API error:', error);
      return [];
    }
  }
}
