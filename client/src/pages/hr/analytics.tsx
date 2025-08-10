import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { BarChart3 } from 'lucide-react';

export default function HRAnalytics() {
  return (
    <ProtectedRoute requiredRole={['hr']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="Analytics & Reports" icon={<BarChart3 className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="hr" />
          
          <main className="flex-1 p-6">
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
              <h2 className="text-2xl font-bold text-neutral-900 mb-4">Analytics & Reports</h2>
              <p className="text-neutral-600 mb-6">Generate comprehensive reports on workforce analytics.</p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800">🚧 This feature is coming soon! HR analytics and reporting will be available here.</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}