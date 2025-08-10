import { User } from '@/types';

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export const getStoredAuth = (): AuthState => {
  try {
    const token = localStorage.getItem('hybridwork_token');
    const userStr = localStorage.getItem('hybridwork_user');
    
    if (!token || !userStr) {
      return {
        user: null,
        token: null,
        isAuthenticated: false,
      };
    }

    const user = JSON.parse(userStr) as User;
    
    return {
      user,
      token,
      isAuthenticated: true,
    };
  } catch (error) {
    console.error('Error parsing stored auth data:', error);
    return {
      user: null,
      token: null,
      isAuthenticated: false,
    };
  }
};

export const setStoredAuth = (user: User, token: string): void => {
  localStorage.setItem('hybridwork_token', token);
  localStorage.setItem('hybridwork_user', JSON.stringify(user));
};

export const clearStoredAuth = (): void => {
  localStorage.removeItem('hybridwork_token');
  localStorage.removeItem('hybridwork_user');
};

export const getAuthHeaders = (): Record<string, string> => {
  const { token } = getStoredAuth();
  
  if (!token) {
    return {
      'Content-Type': 'application/json',
    };
  }

  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Error parsing token:', error);
    return true;
  }
};

export const validateAuthState = (): boolean => {
  const { token, user } = getStoredAuth();
  
  if (!token || !user) {
    return false;
  }

  if (isTokenExpired(token)) {
    clearStoredAuth();
    return false;
  }

  return true;
};
