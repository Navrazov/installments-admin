import { apiClient } from '@/shared/api/client';
import type {
  Organization,
  Branch,
  PaginatedResponse,
  PaginationParams,
  SubscriptionTier,
} from '@/shared/types';

export interface OrganizationFilters extends PaginationParams {
  subscriptionTier?: SubscriptionTier;
  status?: string;
}

export const organizationsApi = {
  getAll: async (params?: OrganizationFilters): Promise<PaginatedResponse<Organization>> => {
    const response = await apiClient.get('/admin/organizations', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Organization> => {
    const response = await apiClient.get(`/admin/organizations/${id}`);
    return response.data;
  },

  create: async (data: {
    name: string;
    slug: string;
    ownerEmail: string;
    ownerFirstName: string;
    ownerLastName: string;
    subscriptionTier: SubscriptionTier;
  }): Promise<Organization> => {
    const response = await apiClient.post('/admin/organizations', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Organization>): Promise<Organization> => {
    const response = await apiClient.patch(`/admin/organizations/${id}`, data);
    return response.data;
  },

  suspend: async (id: string): Promise<Organization> => {
    const response = await apiClient.post(`/admin/organizations/${id}/suspend`);
    return response.data;
  },

  activate: async (id: string): Promise<Organization> => {
    const response = await apiClient.post(`/admin/organizations/${id}/activate`);
    return response.data;
  },

  updateSubscription: async (
    id: string,
    data: { tier: SubscriptionTier }
  ): Promise<Organization> => {
    const response = await apiClient.patch(`/admin/organizations/${id}/subscription`, data);
    return response.data;
  },

  getBranches: async (orgId: string): Promise<Branch[]> => {
    const response = await apiClient.get(`/admin/organizations/${orgId}/branches`);
    return response.data;
  },

  addBranch: async (orgId: string, data: { name: string; address?: string; phone?: string }): Promise<Branch> => {
    const response = await apiClient.post(`/admin/organizations/${orgId}/branches`, data);
    return response.data;
  },

  getUsers: async (orgId: string): Promise<{ data: import('@/shared/types').User[] }> => {
    const response = await apiClient.get(`/admin/organizations/${orgId}/users`);
    return response.data;
  },
};
