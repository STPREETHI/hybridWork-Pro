import { Home, MapPin, CalendarX } from 'lucide-react';
import { useLocation } from 'wouter';

export const QuickActions = () => {
  const [, setLocation] = useLocation();

  const handleWFHRequest = () => {
    console.log('WFH request clicked');
    setLocation('/worker/requests');
  };

  const handleOfficeBooking = () => {
    console.log('Office booking clicked');
    setLocation('/worker/schedule');
  };

  const handleLeaveRequest = () => {
    console.log('Leave request clicked');
    setLocation('/worker/requests');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-6">Quick Actions</h3>
      <div className="space-y-3">
        <button 
          onClick={handleWFHRequest}
          className="w-full flex items-center p-3 text-left bg-accent-50 hover:bg-accent-100 rounded-xl transition-colors"
        >
          <div className="w-10 h-10 bg-accent-500 rounded-lg flex items-center justify-center mr-3">
            <Home className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-medium text-neutral-900">Request WFH</p>
            <p className="text-xs text-neutral-500">Submit work from home request</p>
          </div>
        </button>

        <button 
          onClick={handleOfficeBooking}
          className="w-full flex items-center p-3 text-left bg-primary-50 hover:bg-primary-100 rounded-xl transition-colors"
        >
          <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center mr-3">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-medium text-neutral-900">Book Office Desk</p>
            <p className="text-xs text-neutral-500">Reserve your workspace</p>
          </div>
        </button>

        <button 
          onClick={handleLeaveRequest}
          className="w-full flex items-center p-3 text-left bg-secondary-50 hover:bg-secondary-100 rounded-xl transition-colors"
        >
          <div className="w-10 h-10 bg-secondary-500 rounded-lg flex items-center justify-center mr-3">
            <CalendarX className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-medium text-neutral-900">Request Leave</p>
            <p className="text-xs text-neutral-500">Submit time off request</p>
          </div>
        </button>
      </div>
    </div>
  );
};
