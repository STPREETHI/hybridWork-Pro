export interface User {
  id: string;
  email: string;
  name: string;
  role: 'manager' | 'hr' | 'worker';
  department?: string;
  managerId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Schedule {
  id: string;
  userId: string;
  date: string;
  workLocation: 'office' | 'wfh' | 'off';
  status: 'planned' | 'confirmed' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

export interface WfhRequest {
  id: string;
  userId: string;
  managerId?: string;
  startDate: string;
  endDate: string;
  reason?: string;
  status: 'pending' | 'approved' | 'denied';
  approvedBy?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AiRecommendation {
  id: string;
  userId?: string;
  type: 'weather' | 'traffic' | 'productivity' | 'team';
  title: string;
  description: string;
  recommendation: string;
  priority: 'low' | 'medium' | 'high';
  isActive: boolean;
  expiresAt?: Date;
  metadata?: any;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface Analytics {
  id: string;
  userId?: string;
  date: string;
  workLocation: string;
  productivityScore?: number;
  hoursWorked?: number;
  tasksCompleted?: number;
  metadata?: any;
  createdAt: Date;
}

export interface WeatherData {
  temperature: number;
  description: string;
  condition: string;
  humidity: number;
  windSpeed: number;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}
