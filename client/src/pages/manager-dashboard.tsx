import { useQuery } from '@tanstack/react-query';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { StatsCard } from '@/components/dashboard/stats-card';
import { AIRecommendations } from '@/components/dashboard/ai-recommendations';
import { TeamStatus } from '@/components/dashboard/team-status';
import { WfhRequests } from '@/components/dashboard/wfh-requests';
import { Users, Home, Clock, TrendingUp, Users as UsersIcon } from 'lucide-react';

export default function ManagerDashboard() {
  // Mock data for stats - in real app, these would come from API
  const stats = {
    totalMembers: 24,
    wfhToday: 8,
    pendingRequests: 5,
    productivityScore: '87%'
  };

  return (
    <ProtectedRoute requiredRole={['manager']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="Manager Dashboard" icon={<UsersIcon className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="manager" />
          
          <main className="flex-1 p-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Team Members"
                value={stats.totalMembers}
                icon={Users}
                iconColor="bg-primary-500"
              />
              <StatsCard
                title="WFH Today"
                value={stats.wfhToday}
                icon={Home}
                iconColor="bg-secondary-500"
              />
              <StatsCard
                title="Pending Requests"
                value={stats.pendingRequests}
                icon={Clock}
                iconColor="bg-yellow-500"
              />
              <StatsCard
                title="Productivity"
                value={stats.productivityScore}
                icon={TrendingUp}
                iconColor="bg-green-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* AI Recommendations Panel */}
              <div className="lg:col-span-2">
                <AIRecommendations />
              </div>

              {/* Team Status */}
              <TeamStatus />
            </div>

            {/* WFH Requests Management */}
            <div className="mt-8">
              <WfhRequests />
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
