import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { AIRecommendations } from '@/components/dashboard/ai-recommendations';
import { ScheduleOverview } from '@/components/dashboard/schedule-overview';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { User, Video, Users } from 'lucide-react';

export default function WorkerDashboard() {
  // Mock data for personal stats
  const personalStats = {
    wfhUsed: 6,
    wfhAllowed: 10,
    productivity: 92,
    productivityChange: '+5%'
  };

  return (
    <ProtectedRoute requiredRole={['worker']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="My Workspace" icon={<User className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="worker" />
          
          <main className="flex-1 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* AI Recommendations */}
              <div className="lg:col-span-2 space-y-6">
                {/* Today's AI Recommendations */}
                <AIRecommendations />

                {/* Schedule Overview */}
                <ScheduleOverview />
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <QuickActions />

                {/* Personal Stats */}
                <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-6">Personal Stats</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-neutral-600">WFH Days Used</p>
                        <p className="text-xs text-neutral-400">This month</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-accent-600">{personalStats.wfhUsed}</p>
                        <p className="text-xs text-neutral-400">/ {personalStats.wfhAllowed} allowed</p>
                      </div>
                    </div>

                    <div className="w-full bg-neutral-200 rounded-full h-2">
                      <div 
                        className="bg-accent-500 h-2 rounded-full" 
                        style={{ width: `${(personalStats.wfhUsed / personalStats.wfhAllowed) * 100}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div>
                        <p className="text-sm text-neutral-600">Productivity Score</p>
                        <p className="text-xs text-neutral-400">Last 30 days</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-secondary-600">{personalStats.productivity}%</p>
                        <p className="text-xs text-green-600">{personalStats.productivityChange} from last month</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upcoming Events */}
                <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-6">Upcoming</h3>
                  <div className="space-y-3">
                    <div className="flex items-center p-3 bg-blue-50 rounded-lg">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                        <Video className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">Team Standup</p>
                        <p className="text-xs text-neutral-500">in 15 minutes</p>
                      </div>
                    </div>

                    <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
                      <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center mr-3">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">Project Review</p>
                        <p className="text-xs text-neutral-500">Tomorrow, 2:00 PM</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
