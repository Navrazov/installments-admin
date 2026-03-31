import { apiClient } from '@/shared/api/client';
import type { LoginRequest, LoginResponse, User } from '@/shared/types';

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', data);
    const raw = response.data;
    // Normalize: backend returns flat { accessToken, refreshToken, user }
    // but admin expects { tokens: { accessToken, refreshToken }, user }
    if (raw.tokens) return raw;
    return {
      tokens: { accessToken: raw.accessToken, refreshToken: raw.refreshToken },
      user: raw.user,
    };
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
    return response.data;
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};
