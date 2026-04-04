import { apiClient } from '@/shared/api/client';
import type { User, PaginatedResponse, PaginationParams, InvitePartnerRequest } from '@/shared/types';

export interface UserFilters extends PaginationParams {
  role?: string;
  status?: string;
  organizationId?: string;
}

export const usersApi = {
  getAll: async (params?: UserFilters): Promise<PaginatedResponse<User>> => {
    const response = await apiClient.get('/users', { params });
    return response.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  invite: async (data: InvitePartnerRequest): Promise<User> => {
    const response = await apiClient.post('/users/invite', data);
    return response.data;
  },

  update: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await apiClient.patch(`/users/${id}`, data);
    return response.data;
  },

  deactivate: async (id: string): Promise<User> => {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },
};
