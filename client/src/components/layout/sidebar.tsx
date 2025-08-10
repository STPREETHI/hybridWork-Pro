import { cn } from '@/lib/utils';
import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  ClipboardCheck, 
  BarChart3, 
  Settings,
  FileText,
  CalendarCheck,
  Home,
  MapPin,
  CalendarX
} from 'lucide-react';

interface SidebarProps {
  role: 'manager' | 'hr' | 'worker';
}

export const Sidebar = ({ role }: SidebarProps) => {
  const [location] = useLocation();

  const getMenuItems = () => {
    switch (role) {
      case 'manager':
        return [
          { icon: LayoutDashboard, label: 'Dashboard', href: '/manager' },
          { icon: Users, label: 'Team Overview', href: '/manager/team' },
          { icon: Calendar, label: 'Schedule Management', href: '/manager/schedules' },
          { icon: ClipboardCheck, label: 'WFH Requests', href: '/manager/requests' },
          { icon: BarChart3, label: 'Analytics', href: '/manager/analytics' },
          { icon: Settings, label: 'Settings', href: '/manager/settings' },
        ];
      case 'hr':
        return [
          { icon: LayoutDashboard, label: 'Dashboard', href: '/hr' },
          { icon: Users, label: 'Employee Management', href: '/hr/employees' },
          { icon: FileText, label: 'Policy Management', href: '/hr/policies' },
          { icon: CalendarCheck, label: 'Attendance Tracking', href: '/hr/attendance' },
          { icon: BarChart3, label: 'Analytics & Reports', href: '/hr/analytics' },
          { icon: Settings, label: 'Settings', href: '/hr/settings' },
        ];
      case 'worker':
        return [
          { icon: LayoutDashboard, label: 'Dashboard', href: '/worker' },
          { icon: Calendar, label: 'My Schedule', href: '/worker/schedule' },
          { icon: Home, label: 'WFH Requests', href: '/worker/requests' },
          { icon: BarChart3, label: 'My Analytics', href: '/worker/analytics' },
          { icon: Settings, label: 'Preferences', href: '/worker/settings' },
        ];
      default:
        return [];
    }
  };

  const getRoleColor = () => {
    switch (role) {
      case 'manager':
        return 'text-primary-700 bg-primary-50 hover:text-primary-700 hover:bg-primary-50';
      case 'hr':
        return 'text-secondary-700 bg-secondary-50 hover:text-secondary-700 hover:bg-secondary-50';
      case 'worker':
        return 'text-accent-700 bg-accent-50 hover:text-accent-700 hover:bg-accent-50';
      default:
        return 'text-neutral-700 bg-neutral-50 hover:text-neutral-700 hover:bg-neutral-50';
    }
  };

  const menuItems = getMenuItems();
  const activeColor = getRoleColor();

  return (
    <aside className="w-64 bg-white border-r border-neutral-200 min-h-screen">
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <li key={item.href}>
                <Link 
                  href={item.href}
                  className={cn(
                    "flex items-center px-4 py-3 rounded-xl font-medium transition-all",
                    isActive
                      ? activeColor
                      : "text-neutral-600 hover:text-neutral-700 hover:bg-neutral-50"
                  )}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};
