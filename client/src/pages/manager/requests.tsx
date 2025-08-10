import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-context';
import { apiRequest } from '@/lib/queryClient';
import { ClipboardCheck, CheckCircle, XCircle, Clock, Calendar, User } from 'lucide-react';

export default function ManagerRequests() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch pending WFH requests for this manager
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['/api/wfh-requests', { managerId: user?.id }],
  });

  // Approve/Deny request mutation
  const updateRequest = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: 'approved' | 'denied' }) => {
      return apiRequest('PATCH', `/api/wfh-requests/${requestId}`, {
        status,
        approvedBy: user?.id,
        approvedAt: new Date().toISOString()
      });
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Success",
        description: `Request ${variables.status} successfully!`
      });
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

  const handleApprove = (requestId: string) => {
    updateRequest.mutate({ requestId, status: 'approved' });
  };

  const handleDeny = (requestId: string) => {
    updateRequest.mutate({ requestId, status: 'denied' });
  };

  return (
    <ProtectedRoute requiredRole={['manager']}>
      <div className="min-h-screen bg-gray-50">
        <Navbar title="WFH Requests" icon={<ClipboardCheck className="w-5 h-5 text-white" />} />
        
        <div className="flex">
          <Sidebar role="manager" />
          
          <main className="flex-1 p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-neutral-900">Team WFH Requests</h2>
              <p className="text-neutral-600">Review and approve work from home requests from your team members</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pending & Recent Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <p className="text-neutral-500">Loading requests...</p>
                ) : requests.length === 0 ? (
                  <p className="text-neutral-500">No WFH requests found.</p>
                ) : (
                  <div className="space-y-4">
                    {requests.map((request: any) => (
                      <div key={request.id} className="p-4 border border-neutral-200 rounded-lg">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-neutral-500" />
                            <span className="font-medium">{request.employeeName || 'Employee'}</span>
                          </div>
                          {getStatusBadge(request.status)}
                        </div>
                        
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-neutral-500" />
                          <span className="text-sm">
                            {request.startDate} to {request.endDate}
                          </span>
                        </div>
                        
                        {request.reason && (
                          <p className="text-neutral-600 text-sm mb-3">
                            <strong>Reason:</strong> {request.reason}
                          </p>
                        )}
                        
                        <div className="flex justify-between items-center">
                          <p className="text-xs text-neutral-400">
                            Submitted: {new Date(request.createdAt).toLocaleDateString()}
                          </p>
                          
                          {request.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleApprove(request.id)}
                                disabled={updateRequest.isPending}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDeny(request.id)}
                                disabled={updateRequest.isPending}
                                className="border-red-200 text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="w-3 h-3 mr-1" />
                                Deny
                              </Button>
                            </div>
                          )}
                        </div>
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