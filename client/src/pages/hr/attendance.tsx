import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { CalendarCheck } from 'lucide-react';

export default function HRAttendance() {
  return (
    <ProtectedRoute requiredRole={['hr']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="Attendance Tracking" icon={<CalendarCheck className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="hr" />
          
          <main className="flex-1 p-6">
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
              <h2 className="text-2xl font-bold text-neutral-900 mb-4">Attendance Tracking</h2>
              <p className="text-neutral-600 mb-6">Monitor employee attendance patterns and compliance.</p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800">🚧 This feature is coming soon! Attendance tracking will be available here.</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}