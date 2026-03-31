import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { authApi } from '@/shared/api/auth';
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

const ALLOWED_ROLES = ['SUPER_ADMIN', 'ADMIN_PARTNER', 'super_admin', 'admin_partner'];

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
      if (!ALLOWED_ROLES.includes(userData.role)) {
        localStorage.removeItem('admin_access_token');
        localStorage.removeItem('admin_refresh_token');
        setUser(null);
        throw new Error('Недостаточно прав для доступа к админ-панели');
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
    if (!ALLOWED_ROLES.includes(response.user.role)) {
      throw new Error('Недостаточно прав для доступа к админ-панели');
    }
    const accessToken = response.tokens?.accessToken ?? (response as any).accessToken;
    const refreshToken = response.tokens?.refreshToken ?? (response as any).refreshToken;
    localStorage.setItem('admin_access_token', accessToken);
    localStorage.setItem('admin_refresh_token', refreshToken);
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
