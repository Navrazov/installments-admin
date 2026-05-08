import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { authApi } from '@/shared/api/auth';
import { isPlatformAdmin } from '@/shared/lib/roles';
import type { User, LoginRequest } from '@/shared/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCESS_DENIED = 'Недостаточно прав для доступа к админ-панели';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const token = localStorage.getItem('admin_access_token');
      if (!token) {
        setUser(null);
        return;
      }
      const userData = await authApi.me();
      if (!isPlatformAdmin(userData)) {
        localStorage.removeItem('admin_access_token');
        localStorage.removeItem('admin_refresh_token');
        setUser(null);
        throw new Error(ACCESS_DENIED);
      }
      setUser(userData);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  const login = async (data: LoginRequest) => {
    const response = await authApi.login(data);
    if (!isPlatformAdmin(response.user)) {
      throw new Error(ACCESS_DENIED);
    }
    localStorage.setItem('admin_access_token', response.tokens.accessToken);
    localStorage.setItem('admin_refresh_token', response.tokens.refreshToken);
    setUser(response.user);
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
