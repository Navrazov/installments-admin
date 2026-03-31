import { apiClient } from '@/shared/api/client';
import type { User, PaginatedResponse, PaginationParams, InvitePartnerRequest } from '@/shared/types';

export interface UserFilters extends PaginationParams {
  role?: string;
  status?: string;
  organizationId?: string;
}

export const usersApi = {
  getAll: async (params?: UserFilters): Promise<PaginatedResponse<User>> => {
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await apiClient.get(`/admin/users/${id}`);
    return response.data;
  },

  invite: async (data: InvitePartnerRequest): Promise<User> => {
    const response = await apiClient.post('/admin/users/invite-partner', data);
    return response.data;
  },

  update: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await apiClient.patch(`/admin/users/${id}`, data);
    return response.data;
  },

  deactivate: async (id: string): Promise<User> => {
    const response = await apiClient.post(`/admin/users/${id}/deactivate`);
    return response.data;
  },

  activate: async (id: string): Promise<User> => {
    const response = await apiClient.post(`/admin/users/${id}/activate`);
    return response.data;
  },
};
