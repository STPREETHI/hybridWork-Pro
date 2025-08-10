import { Bell, Brain, Building2, User } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';

interface NavbarProps {
  title: string;
  icon: React.ReactNode;
}

export const Navbar = ({ title, icon }: NavbarProps) => {
  const { user, logout } = useAuth();

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'manager':
        return 'bg-primary-500';
      case 'hr':
        return 'bg-secondary-500';
      case 'worker':
        return 'bg-accent-500';
      default:
        return 'bg-neutral-500';
    }
  };

  return (
    <nav className="bg-white border-b border-neutral-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className={`w-8 h-8 ${getRoleColor(user?.role || '')} rounded-lg flex items-center justify-center mr-3`}>
            {icon}
          </div>
          <h1 className="text-xl font-semibold text-neutral-900">{title}</h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" className="relative">
            <Brain className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-secondary-500 rounded-full"></span>
          </Button>
          
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </Button>
          
          <div className="flex items-center">
            <div className={`w-8 h-8 ${getRoleColor(user?.role || '')} bg-opacity-20 rounded-full flex items-center justify-center mr-2`}>
              <User className={`w-5 h-5 ${user?.role === 'manager' ? 'text-primary-600' : user?.role === 'hr' ? 'text-secondary-600' : 'text-accent-600'}`} />
            </div>
            <div className="mr-2">
              <span className="text-sm font-medium text-neutral-700">{user?.name}</span>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};
