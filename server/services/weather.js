const axios = require('axios');

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

const getWeatherRecommendation = async (location = 'London') => {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error('OpenWeather API key not configured');
    }

    const weatherResponse = await axios.get(`${OPENWEATHER_BASE_URL}/weather`, {
      params: {
        q: location,
        appid: OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });

    const weather = weatherResponse.data;
    
    // Calculate work recommendation based on weather
    const recommendation = calculateWeatherRecommendation(weather);

    return {
      location: weather.name,
      current: {
        temperature: Math.round(weather.main.temp),
        condition: weather.weather[0].main,
        description: weather.weather[0].description,
        humidity: weather.main.humidity,
        windSpeed: weather.wind?.speed || 0,
        visibility: weather.visibility / 1000 // Convert to km
      },
      recommendation
    };
  } catch (error) {
    console.error('Weather API error:', error.message);
    
    // Return default recommendation if weather service fails
    return {
      location: location,
      current: {
        temperature: null,
        condition: 'Unknown',
        description: 'Weather data unavailable',
        humidity: null,
        windSpeed: null,
        visibility: null
      },
      recommendation: {
        location: 'hybrid',
        score: 50,
        reasoning: 'Weather data unavailable. Consider flexible work arrangement.',
        factors: {
          commute: 'Unknown weather conditions',
          comfort: 'Weather data not available',
          productivity: 'Choose based on personal preference'
        }
      }
    };
  }
};

const calculateWeatherRecommendation = (weather) => {
  let score = 50; // Base score
  let reasoning = '';
  const factors = {};

  const temp = weather.main.temp;
  const condition = weather.weather[0].main.toLowerCase();
  const windSpeed = weather.wind?.speed || 0;
  const humidity = weather.main.humidity;

  // Temperature factor
  if (temp >= 18 && temp <= 25) {
    score += 15;
    factors.comfort = 'Ideal temperature for commuting';
  } else if (temp < 0 || temp > 35) {
    score -= 20;
    factors.comfort = 'Extreme temperature, consider working from home';
  } else if (temp < 10 || temp > 30) {
    score -= 10;
    factors.comfort = 'Uncomfortable temperature for commuting';
  } else {
    factors.comfort = 'Acceptable temperature';
  }

  // Weather condition factor
  if (['rain', 'drizzle', 'thunderstorm', 'snow'].includes(condition)) {
    score -= 25;
    factors.commute = 'Poor weather conditions, commuting may be difficult';
    reasoning += 'Poor weather conditions suggest working from home. ';
  } else if (['clear', 'clouds'].includes(condition)) {
    score += 10;
    factors.commute = 'Good weather for commuting';
    reasoning += 'Pleasant weather conditions favor office work. ';
  } else {
    factors.commute = 'Moderate weather conditions';
  }

  // Wind factor
  if (windSpeed > 10) {
    score -= 10;
    factors.commute += ' Strong winds may affect commute.';
  }

  // Humidity factor
  if (humidity > 80) {
    score -= 5;
    factors.comfort += ' High humidity may be uncomfortable.';
  }

  // Determine recommendation
  let recommendedLocation;
  if (score >= 70) {
    recommendedLocation = 'office';
    reasoning += 'Excellent conditions for office work.';
    factors.productivity = 'Great weather for in-person collaboration';
  } else if (score >= 40) {
    recommendedLocation = 'hybrid';
    reasoning += 'Consider flexible work arrangement based on preference.';
    factors.productivity = 'Weather allows for either option';
  } else {
    recommendedLocation = 'home';
    reasoning += 'Weather conditions favor working from home.';
    factors.productivity = 'Avoid commute and work comfortably from home';
  }

  return {
    location: recommendedLocation,
    score: Math.max(0, Math.min(100, score)),
    reasoning: reasoning.trim(),
    factors
  };
};

const getForecast = async (location = 'London', days = 5) => {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error('OpenWeather API key not configured');
    }

    const forecastResponse = await axios.get(`${OPENWEATHER_BASE_URL}/forecast`, {
      params: {
        q: location,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        cnt: days * 8 // 8 forecasts per day (every 3 hours)
      }
    });

    const forecast = forecastResponse.data;
    
    // Group forecasts by day
    const dailyForecasts = {};
    forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = [];
      }
      dailyForecasts[date].push(item);
    });

    // Calculate daily recommendations
    const recommendations = Object.keys(dailyForecasts).map(date => {
      const dayForecasts = dailyForecasts[date];
      const midDayForecast = dayForecasts[Math.floor(dayForecasts.length / 2)];
      
      const recommendation = calculateWeatherRecommendation(midDayForecast);
      
      return {
        date,
        weather: {
          temperature: Math.round(midDayForecast.main.temp),
          condition: midDayForecast.weather[0].main,
          description: midDayForecast.weather[0].description
        },
        recommendation
      };
    });

    return {
      location: forecast.city.name,
      forecasts: recommendations
    };
  } catch (error) {
    console.error('Forecast API error:', error.message);
    throw error;
  }
};

module.exports = {
  getWeatherRecommendation,
  getForecast
};