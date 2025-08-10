import { useQuery } from '@tanstack/react-query';
import { Schedule } from '@/types';

export const ScheduleOverview = () => {
  const today = new Date().toISOString().split('T')[0];
  const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const { data: schedules = [], isLoading } = useQuery<Schedule[]>({
    queryKey: ['/api/schedules', { startDate: today, endDate }],
  });

  const getWorkLocationColor = (location: string) => {
    switch (location) {
      case 'office':
        return 'bg-green-500';
      case 'wfh':
        return 'bg-blue-500';
      case 'off':
        return 'bg-neutral-400';
      default:
        return 'bg-neutral-300';
    }
  };

  const getWorkLocationDisplay = (location: string, date: string) => {
    const isToday = date === today;
    const dayNumber = new Date(date).getDate();
    
    let bgColor = 'bg-neutral-100 border border-neutral-200';
    let textColor = 'text-neutral-400';
    
    if (location === 'office') {
      bgColor = 'bg-green-100 border border-green-300';
      textColor = 'text-green-800';
    } else if (location === 'wfh') {
      bgColor = 'bg-blue-100 border border-blue-300';
      textColor = 'text-blue-800';
    }
    
    if (isToday) {
      bgColor += ' border-2 border-primary-500';
      textColor = 'text-primary-800 font-bold';
    }
    
    return {
      bgColor,
      textColor,
      dayNumber
    };
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-neutral-200 rounded w-1/2 mb-6"></div>
          <div className="grid grid-cols-7 gap-2 mb-4">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-4 bg-neutral-200 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="aspect-square bg-neutral-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Generate week view
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const currentWeek = [];
  const startOfWeek = new Date();
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
  startOfWeek.setDate(diff);

  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const schedule = schedules.find(s => s.date === dateStr);
    currentWeek.push({
      date: dateStr,
      dayNumber: date.getDate(),
      workLocation: schedule?.workLocation || 'off'
    });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900">This Week's Schedule</h3>
        <button className="text-sm text-accent-600 hover:text-accent-700">View full calendar →</button>
      </div>
      
      <div className="grid grid-cols-7 gap-2 mb-4">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-neutral-500 py-2">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-2 mb-4">
        {currentWeek.map((day) => {
          const { bgColor, textColor, dayNumber } = getWorkLocationDisplay(day.workLocation, day.date);
          
          return (
            <div key={day.date} className={`aspect-square ${bgColor} rounded-lg flex items-center justify-center relative`}>
              <span className={`text-sm font-medium ${textColor}`}>{dayNumber}</span>
              <div className={`absolute bottom-1 left-1 w-2 h-2 ${getWorkLocationColor(day.workLocation)} rounded-full`}></div>
            </div>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="flex items-center space-x-4 mt-4 text-xs">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
          <span className="text-neutral-600">Office</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
          <span className="text-neutral-600">WFH</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-primary-500 rounded-full mr-2"></div>
          <span className="text-neutral-600">Today</span>
        </div>
      </div>
    </div>
  );
};
