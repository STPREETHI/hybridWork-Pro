import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-context';
import { apiRequest } from '@/lib/queryClient';
import { Home, Plus, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function WorkerRequests() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reason: ''
  });

  // Fetch user's WFH requests
  const { data: requests = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/wfh-requests'],
    enabled: !!user?.id,
  });

  // Create WFH request mutation
  const createRequest = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', '/api/wfh-requests', {
        ...data,
        userId: user?.id,
        managerId: user?.managerId
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "WFH request submitted successfully!"
      });
      setShowForm(false);
      setFormData({ startDate: '', endDate: '', reason: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/wfh-requests'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    createRequest.mutate(formData);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 border-green-200"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>;
      case 'denied':
        return <Badge className="bg-red-100 text-red-800 border-red-200"><XCircle className="w-3 h-3 mr-1" /> Denied</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    }
  };

  return (
    <ProtectedRoute requiredRole={['worker']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="WFH Requests" icon={<Home className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="worker" />
          
          <main className="flex-1 p-6">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-neutral-900">WFH Requests</h2>
                <p className="text-neutral-600">Submit and track your work from home requests</p>
              </div>
              <Button 
                onClick={() => {
                  console.log('New Request button clicked, showForm:', showForm);
                  setShowForm(!showForm);
                }} 
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                {showForm ? 'Cancel' : 'New Request'}
              </Button>
            </div>

            {showForm && (
              <Card className="mb-6 border-2 border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-lg text-blue-900">Submit New WFH Request</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Start Date</label>
                        <Input
                          type="date"
                          value={formData.startDate}
                          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">End Date</label>
                        <Input
                          type="date"
                          value={formData.endDate}
                          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Reason (Optional)</label>
                      <Textarea
                        value={formData.reason}
                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        placeholder="Reason for work from home request..."
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" disabled={createRequest.isPending}>
                        {createRequest.isPending ? 'Submitting...' : 'Submit Request'}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">My WFH Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <p className="text-neutral-500">Loading requests...</p>
                ) : requests.length === 0 ? (
                  <p className="text-neutral-500">No WFH requests found. Submit your first request above!</p>
                ) : (
                  <div className="space-y-4">
                    {(requests as any[]).map((request: any) => (
                      <div key={request.id} className="p-4 border border-neutral-200 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-neutral-500" />
                            <span className="font-medium">
                              {request.startDate} to {request.endDate}
                            </span>
                          </div>
                          {getStatusBadge(request.status)}
                        </div>
                        {request.reason && (
                          <p className="text-neutral-600 text-sm mb-2">{request.reason}</p>
                        )}
                        <p className="text-xs text-neutral-400">
                          Submitted: {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}