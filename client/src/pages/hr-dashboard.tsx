import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { StatsCard } from '@/components/dashboard/stats-card';
import { Users, CheckCircle, Home, CalendarX, UserCheck, ShieldCheck, Clock, Calendar, UserPlus, FileText, AlertCircle } from 'lucide-react';

export default function HRDashboard() {
  // Mock data for HR stats
  const stats = {
    totalEmployees: 156,
    activeEmployees: 142,
    wfhEmployees: 68,
    onLeave: 14
  };

  return (
    <ProtectedRoute requiredRole={['hr']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="HR Dashboard" icon={<UserCheck className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="hr" />
          
          <main className="flex-1 p-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Total Employees"
                value={stats.totalEmployees}
                icon={Users}
                iconColor="bg-secondary-500"
              />
              <StatsCard
                title="Active Today"
                value={stats.activeEmployees}
                icon={CheckCircle}
                iconColor="bg-green-500"
              />
              <StatsCard
                title="Working from Home"
                value={stats.wfhEmployees}
                icon={Home}
                iconColor="bg-blue-500"
              />
              <StatsCard
                title="On Leave"
                value={stats.onLeave}
                icon={CalendarX}
                iconColor="bg-yellow-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Policy Compliance */}
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-6">Policy Compliance Overview</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center">
                      <ShieldCheck className="w-5 h-5 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium text-neutral-900">WFH Policy Compliance</p>
                        <p className="text-sm text-neutral-500">Monthly WFH limits adherence</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-green-600">94%</span>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 text-yellow-600 mr-3" />
                      <div>
                        <p className="font-medium text-neutral-900">Attendance Policy</p>
                        <p className="text-sm text-neutral-500">On-time attendance tracking</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-yellow-600">87%</span>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 text-blue-600 mr-3" />
                      <div>
                        <p className="font-medium text-neutral-900">Leave Policy</p>
                        <p className="text-sm text-neutral-500">Proper leave request procedures</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-blue-600">98%</span>
                  </div>
                </div>
              </div>

              {/* Recent Activities */}
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-6">Recent HR Activities</h3>
                <div className="space-y-4">
                  <div className="flex items-start p-3 hover:bg-neutral-50 rounded-lg transition-colors">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <UserPlus className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900">New Employee Onboarded</p>
                      <p className="text-xs text-neutral-500 truncate">Anna Wilson joined Marketing team</p>
                      <p className="text-xs text-neutral-400 mt-1">2 hours ago</p>
                    </div>
                  </div>

                  <div className="flex items-start p-3 hover:bg-neutral-50 rounded-lg transition-colors">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900">Policy Updated</p>
                      <p className="text-xs text-neutral-500 truncate">WFH policy revised - effective Feb 1</p>
                      <p className="text-xs text-neutral-400 mt-1">5 hours ago</p>
                    </div>
                  </div>

                  <div className="flex items-start p-3 hover:bg-neutral-50 rounded-lg transition-colors">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <AlertCircle className="w-4 h-4 text-yellow-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900">Compliance Alert</p>
                      <p className="text-xs text-neutral-500 truncate">3 employees exceeded WFH limits</p>
                      <p className="text-xs text-neutral-400 mt-1">1 day ago</p>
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
