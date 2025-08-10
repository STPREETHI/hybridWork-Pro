import { useState, useEffect } from 'react';
import { User } from '@/types';
import { 
  getStoredAuth, 
  setStoredAuth, 
  clearStoredAuth, 
  validateAuthState 
} from '@/lib/auth';
import { apiRequest } from '@/lib/api';

interface UseAuthReturn {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      if (validateAuthState()) {
        const authState = getStoredAuth();
        setUser(authState.user);
        setToken(authState.token);
        setIsAuthenticated(true);
        
        // Verify with server
        await refreshUser();
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      handleLogout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string, role: string): Promise<void> => {
    try {
      setIsLoading(true);
      
      const response = await apiRequest('POST', '/api/auth/login', {
        email,
        password,
        role,
      });

      const data = await response.json();
      
      if (data.token && data.user) {
        setStoredAuth(data.user, data.token);
        setUser(data.user);
        setToken(data.token);
        setIsAuthenticated(true);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    handleLogout();
  };

  const handleLogout = () => {
    clearStoredAuth();
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const response = await apiRequest('GET', '/api/auth/me');
      const userData = await response.json();
      
      if (userData) {
        setUser(userData);
        
        // Update stored user data while keeping token
        const authState = getStoredAuth();
        if (authState.token) {
          setStoredAuth(userData, authState.token);
        }
      }
    } catch (error) {
      console.error('Refresh user error:', error);
      // If refresh fails, user might need to re-login
      handleLogout();
      throw error;
    }
  };

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    refreshUser,
  };
};
