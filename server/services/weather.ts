interface WeatherData {
  temperature: number;
  description: string;
  condition: string;
  humidity: number;
  windSpeed: number;
}

export class WeatherService {
  // Generate realistic weather data without requiring external API
  async getCurrentWeather(city: string = 'London'): Promise<WeatherData> {
    // Create realistic weather patterns based on current date and location
    const date = new Date();
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
    
    // Base temperature varies by season (simple model)
    const seasonalTemp = 15 + 10 * Math.sin((dayOfYear - 80) * 2 * Math.PI / 365);
    
    // Add some randomness based on city hash for consistency
    const cityHash = city.split('').reduce((hash, char) => hash + char.charCodeAt(0), 0);
    const randomVariation = (cityHash % 20 - 10) / 2; // -5 to +5 degrees
    const temperature = Math.round(seasonalTemp + randomVariation);
    
    // Weather conditions based on temperature and pseudo-randomness
    const conditions = ['clear', 'clouds', 'rain', 'drizzle', 'snow'];
    const descriptions = {
      'clear': 'clear sky',
      'clouds': 'few clouds',
      'rain': 'light rain',
      'drizzle': 'light drizzle',
      'snow': 'light snow'
    };
    
    // Determine weather based on temperature and day
    let condition = 'clear';
    if (temperature < 0) {
      condition = Math.random() > 0.7 ? 'snow' : 'clouds';
    } else if (temperature < 10) {
      condition = Math.random() > 0.6 ? 'rain' : 'clouds';
    } else if (temperature > 25) {
      condition = Math.random() > 0.8 ? 'clear' : 'clouds';
    } else {
      const rand = (cityHash + dayOfYear) % 100;
      if (rand < 40) condition = 'clear';
      else if (rand < 70) condition = 'clouds';
      else if (rand < 90) condition = 'drizzle';
      else condition = 'rain';
    }
    
    return {
      temperature,
      condition,
      description: descriptions[condition as keyof typeof descriptions],
      humidity: Math.round(40 + (cityHash % 40)), // 40-80%
      windSpeed: Math.round((cityHash % 15)), // 0-15 m/s
    };
  }

  async getWeatherForecast(city: string = 'London', days: number = 5) {
    const forecast = [];
    const today = new Date();
    
    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Simulate different weather for each day
      const weather = await this.getCurrentWeather(city + i); // Add variation
      
      forecast.push({
        date: date.toISOString(),
        temperature: weather.temperature + (Math.random() - 0.5) * 4, // Small daily variation
        description: weather.description,
        condition: weather.condition,
      });
    }
    
    return forecast;
  }

  generateWeatherRecommendation(weatherData: WeatherData) {
    const { temperature, condition } = weatherData;
    
    let recommendation = 'hybrid';
    let reasoning = 'Moderate weather conditions allow for flexible work arrangement.';
    let confidence = 70;
    
    if (condition.includes('rain') || condition.includes('storm')) {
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
