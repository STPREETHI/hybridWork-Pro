import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { WfhRequest } from '@/types';
import { apiRequest } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export const WfhRequests = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: requests = [], isLoading } = useQuery<WfhRequest[]>({
    queryKey: ['/api/wfh-requests'],
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest('PATCH', `/api/wfh-requests/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wfh-requests'] });
      toast({
        title: "Request updated",
        description: "WFH request has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleApprove = (id: string) => {
    updateRequestMutation.mutate({ id, status: 'approved' });
  };

  const handleDeny = (id: string) => {
    updateRequestMutation.mutate({ id, status: 'denied' });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-neutral-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-neutral-100 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const pendingRequests = requests.filter(req => req.status === 'pending');

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900">Pending WFH Requests</h3>
        <button className="text-sm text-primary-600 hover:text-primary-700">View all →</button>
      </div>
      
      {pendingRequests.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-neutral-500">No pending requests</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingRequests.map((request) => (
            <div key={request.id} className="flex items-center justify-between p-4 border border-neutral-200 rounded-xl">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-sm font-medium text-neutral-600">
                    {getInitials('User Name')}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Employee Request</p>
                  <p className="text-sm text-neutral-500">
                    {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                  </p>
                  {request.reason && (
                    <p className="text-xs text-neutral-400">{request.reason}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeny(request.id)}
                  disabled={updateRequestMutation.isPending}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Deny
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleApprove(request.id)}
                  disabled={updateRequestMutation.isPending}
                >
                  Approve
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
