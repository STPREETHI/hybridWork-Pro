import { useQuery } from '@tanstack/react-query';
import { Brain, CloudRain, TrendingUp, Users, Clock, BarChart } from 'lucide-react';
import { AiRecommendation } from '@/types';

export const AIRecommendations = () => {
  const { data: recommendations = [], isLoading } = useQuery<AiRecommendation[]>({
    queryKey: ['/api/recommendations'],
  });

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'weather':
        return CloudRain;
      case 'productivity':
        return TrendingUp;
      case 'team':
        return Users;
      default:
        return Brain;
    }
  };

  const getRecommendationColor = (type: string, priority: string) => {
    if (priority === 'high') return 'bg-red-500';
    if (type === 'weather') return 'bg-blue-500';
    if (type === 'productivity') return 'bg-green-500';
    if (type === 'team') return 'bg-yellow-500';
    return 'bg-neutral-500';
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-neutral-200 rounded w-1/3"></div>
          <div className="space-y-3">
            <div className="h-20 bg-neutral-100 rounded-xl"></div>
            <div className="h-20 bg-neutral-100 rounded-xl"></div>
            <div className="h-20 bg-neutral-100 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900 flex items-center">
          <Brain className="w-5 h-5 text-secondary-500 mr-2" />
          AI Recommendations
        </h3>
        <span className="text-xs bg-secondary-100 text-secondary-700 px-2 py-1 rounded-full">Live</span>
      </div>
      
      {recommendations.length === 0 ? (
        <div className="text-center py-8">
          <Brain className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <p className="text-neutral-500">No recommendations available</p>
          <p className="text-sm text-neutral-400">Check back later for AI-powered insights</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec) => {
            const Icon = getRecommendationIcon(rec.type);
            const bgColor = getRecommendationColor(rec.type, rec.priority);
            const borderColor = rec.priority === 'high' ? 'border-red-200' : 
                              rec.type === 'weather' ? 'border-blue-200' :
                              rec.type === 'productivity' ? 'border-green-200' :
                              'border-yellow-200';
            const containerBg = rec.priority === 'high' ? 'bg-red-50' :
                              rec.type === 'weather' ? 'bg-blue-50' :
                              rec.type === 'productivity' ? 'bg-green-50' :
                              'bg-yellow-50';
            
            return (
              <div key={rec.id} className={`flex items-start p-4 ${containerBg} rounded-xl border ${borderColor}`}>
                <div className={`w-10 h-10 ${bgColor} rounded-lg flex items-center justify-center mr-4`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-neutral-900 mb-1">{rec.title}</h4>
                  <p className="text-sm text-neutral-600 mb-2">{rec.description}</p>
                  <div className="flex items-center text-xs text-neutral-500">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>Priority: {rec.priority}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
