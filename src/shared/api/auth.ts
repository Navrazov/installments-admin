import { apiClient } from '@/shared/api/client';
import { toUser } from '@/shared/lib/transform';
import type { LoginRequest, LoginResponse, User } from '@/shared/types';

const normalizeLogin = (raw: any): LoginResponse => {
  // Backend returns flat { accessToken, refreshToken, user };
  // older shape was { tokens: {...}, user }.
  const tokens = raw.tokens
    ? raw.tokens
    : { accessToken: raw.accessToken, refreshToken: raw.refreshToken };
  return { tokens, user: toUser(raw.user) };
};

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return normalizeLogin(response.data);
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      localStorage.removeItem('admin_access_token');
      localStorage.removeItem('admin_refresh_token');
    }
  },

  refresh: async (refreshToken: string): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return normalizeLogin(response.data);
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me');
    return toUser(response.data);
  },
};
