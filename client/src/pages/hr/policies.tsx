import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { FileText } from 'lucide-react';

export default function HRPolicies() {
  return (
    <ProtectedRoute requiredRole={['hr']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="Policy Management" icon={<FileText className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="hr" />
          
          <main className="flex-1 p-6">
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
              <h2 className="text-2xl font-bold text-neutral-900 mb-4">Policy Management</h2>
              <p className="text-neutral-600 mb-6">Create and manage company policies for hybrid work arrangements.</p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800">🚧 This feature is coming soon! Policy management tools will be available here.</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}