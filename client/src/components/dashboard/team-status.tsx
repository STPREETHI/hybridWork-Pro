import { useQuery } from '@tanstack/react-query';
import { User } from '@/types';

export const TeamStatus = () => {
  const { data: teamMembers = [], isLoading } = useQuery<User[]>({
    queryKey: ['/api/team'],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'office':
        return 'bg-green-100 text-green-800';
      case 'wfh':
        return 'bg-blue-100 text-blue-800';
      case 'hybrid':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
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
              <div key={i} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-neutral-200 rounded-full mr-3"></div>
                  <div>
                    <div className="h-4 bg-neutral-200 rounded w-24 mb-1"></div>
                    <div className="h-3 bg-neutral-200 rounded w-16"></div>
                  </div>
                </div>
                <div className="h-6 bg-neutral-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-6">Team Status Today</h3>
      <div className="space-y-4">
        {teamMembers.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-neutral-500">No team members found</p>
          </div>
        ) : (
          teamMembers.map((member) => (
            <div key={member.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-xs font-medium text-primary-600">
                    {getInitials(member.name)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-900">{member.name}</p>
                  <p className="text-xs text-neutral-500">{member.department}</p>
                </div>
              </div>
              <div className="flex items-center">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${getStatusColor('office')}`}>
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                  Office
                </span>
              </div>
            </div>
          ))
        )}
        
        {teamMembers.length > 0 && (
          <button className="w-full text-center text-sm text-primary-600 hover:text-primary-700 py-2">
            View all team members →
          </button>
        )}
      </div>
    </div>
  );
};
