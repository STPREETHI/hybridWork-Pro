import { WeatherService } from './weather';
import { storage } from '../storage';
import { InsertAiRecommendation } from '@shared/schema';

export class AIRecommendationService {
  private weatherService: WeatherService;

  constructor() {
    this.weatherService = new WeatherService();
  }

  async generateWeatherRecommendations(userId: string): Promise<InsertAiRecommendation[]> {
    const recommendations: InsertAiRecommendation[] = [];
    
    try {
      const weather = await this.weatherService.getCurrentWeather();
      const tomorrow = await this.weatherService.getWeatherForecast();
      
      // Rain recommendation
      if (weather.condition.includes('rain') || weather.condition.includes('storm')) {
        recommendations.push({
          userId,
          type: 'weather',
          title: 'Heavy Rain Expected',
          description: `${weather.description} with ${weather.temperature}°C. Consider WFH to avoid commuting difficulties.`,
          recommendation: 'wfh',
          priority: 'high',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
          metadata: { weather, source: 'openweather' },
        });
      }

      // Perfect weather recommendation
      if (weather.condition === 'clear' && weather.temperature >= 18 && weather.temperature <= 25) {
        recommendations.push({
          userId,
          type: 'weather',
          title: 'Perfect Office Day!',
          description: `Beautiful weather (${weather.temperature}°C, ${weather.description}). Great day for office collaboration.`,
          recommendation: 'office',
          priority: 'medium',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          metadata: { weather, source: 'openweather' },
        });
      }

      // Extreme weather recommendation
      if (weather.temperature > 35 || weather.temperature < 0) {
        recommendations.push({
          userId,
          type: 'weather',
          title: 'Extreme Weather Alert',
          description: `Extreme temperature (${weather.temperature}°C). WFH recommended for comfort and safety.`,
          recommendation: 'wfh',
          priority: 'high',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          metadata: { weather, source: 'openweather' },
        });
      }

    } catch (error) {
      console.error('Error generating weather recommendations:', error);
    }

    return recommendations;
  }

  async generateProductivityRecommendations(userId: string): Promise<InsertAiRecommendation[]> {
    const recommendations: InsertAiRecommendation[] = [];
    
    try {
      const analytics = await storage.getUserAnalytics(userId, 30); // Last 30 days
      
      if (analytics.length > 0) {
        const wfhDays = analytics.filter(a => a.workLocation === 'wfh');
        const officeDays = analytics.filter(a => a.workLocation === 'office');
        
        const avgWfhProductivity = wfhDays.reduce((sum, day) => sum + (day.productivityScore || 0), 0) / wfhDays.length;
        const avgOfficeProductivity = officeDays.reduce((sum, day) => sum + (day.productivityScore || 0), 0) / officeDays.length;
        
        if (avgWfhProductivity > avgOfficeProductivity + 10) {
          recommendations.push({
            userId,
            type: 'productivity',
            title: 'WFH Productivity Boost',
            description: `Your productivity is ${Math.round(avgWfhProductivity - avgOfficeProductivity)}% higher when working from home.`,
            recommendation: 'wfh',
            priority: 'medium',
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
            metadata: { wfhScore: avgWfhProductivity, officeScore: avgOfficeProductivity },
          });
        }
        
        if (avgOfficeProductivity > avgWfhProductivity + 10) {
          recommendations.push({
            userId,
            type: 'productivity',
            title: 'Office Collaboration Benefits',
            description: `Your productivity is ${Math.round(avgOfficeProductivity - avgWfhProductivity)}% higher in the office environment.`,
            recommendation: 'office',
            priority: 'medium',
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            metadata: { wfhScore: avgWfhProductivity, officeScore: avgOfficeProductivity },
          });
        }
      }
    } catch (error) {
      console.error('Error generating productivity recommendations:', error);
    }

    return recommendations;
  }

  async generateTeamRecommendations(userId: string): Promise<InsertAiRecommendation[]> {
    const recommendations: InsertAiRecommendation[] = [];
    
    try {
      const user = await storage.getUser(userId);
      if (!user) return recommendations;

      const today = new Date().toISOString().split('T')[0];
      const teamSchedules = await storage.getTeamSchedules(user.managerId || userId, today);
      
      const officeCount = teamSchedules.filter(s => s.workLocation === 'office').length;
      const totalCount = teamSchedules.length;
      
      if (officeCount >= totalCount * 0.7) {
        recommendations.push({
          userId,
          type: 'team',
          title: 'High Team Office Presence',
          description: `${officeCount} of ${totalCount} team members are in office today. Great for collaboration!`,
          recommendation: 'office',
          priority: 'medium',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          metadata: { officeCount, totalCount, date: today },
        });
      }
      
      if (officeCount <= totalCount * 0.3) {
        recommendations.push({
          userId,
          type: 'team',
          title: 'Low Office Attendance',
          description: `Only ${officeCount} of ${totalCount} team members in office. Consider WFH for focus work.`,
          recommendation: 'wfh',
          priority: 'low',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          metadata: { officeCount, totalCount, date: today },
        });
      }
      
    } catch (error) {
      console.error('Error generating team recommendations:', error);
    }

    return recommendations;
  }

  async generateAllRecommendations(userId: string): Promise<void> {
    try {
      const weatherRecs = await this.generateWeatherRecommendations(userId);
      const productivityRecs = await this.generateProductivityRecommendations(userId);
      const teamRecs = await this.generateTeamRecommendations(userId);
      
      const allRecommendations = [...weatherRecs, ...productivityRecs, ...teamRecs];
      
      for (const rec of allRecommendations) {
        await storage.createAiRecommendation(rec);
      }
      
    } catch (error) {
      console.error('Error generating all recommendations:', error);
    }
  }
}
