import { apiClient } from '@/shared/api/client';
import { toOrganization } from '@/shared/lib/transform';
import type {
  Organization,
  PaginatedResponse,
  PaginationParams,
  SubscriptionTier,
} from '@/shared/types';

export interface OrganizationFilters extends PaginationParams {
  subscriptionTier?: SubscriptionTier;
  status?: string;
}

interface BackendOrgListResponse {
  organizations: unknown[];
  total: number;
}

export const organizationsApi = {
  getAll: async (params?: OrganizationFilters): Promise<PaginatedResponse<Organization>> => {
    const { data } = await apiClient.get<BackendOrgListResponse>('/organizations', { params });
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 20;
    return {
      data: (data.organizations ?? []).map(toOrganization),
      total: data.total ?? 0,
      page,
      limit,
      totalPages: limit > 0 ? Math.ceil((data.total ?? 0) / limit) : 0,
    };
  },

  getById: async (id: string): Promise<Organization> => {
    const { data } = await apiClient.get(`/organizations/${id}`);
    return toOrganization(data);
  },

  create: async (data: {
    name: string;
    slug: string;
    ownerEmail: string;
    ownerFirstName: string;
    ownerLastName: string;
    subscriptionTier: SubscriptionTier;
  }): Promise<Organization> => {
    const response = await apiClient.post('/organizations', data);
    return toOrganization(response.data);
  },

  update: async (id: string, data: Partial<Organization>): Promise<Organization> => {
    const response = await apiClient.patch(`/organizations/${id}`, data);
    return toOrganization(response.data);
  },

  suspend: async (id: string): Promise<Organization> => {
    const response = await apiClient.post(`/organizations/${id}/suspend`);
    return toOrganization(response.data);
  },

  activate: async (id: string): Promise<Organization> => {
    const response = await apiClient.post(`/organizations/${id}/activate`);
    return toOrganization(response.data);
  },

  updateSubscription: async (
    id: string,
    data: { tier: SubscriptionTier },
  ): Promise<Organization> => {
    const response = await apiClient.post(`/organizations/${id}/subscription`, { tier: data.tier });
    return toOrganization(response.data);
  },

  addBranch: async (
    orgId: string,
    branch: { name: string; address?: string; phone?: string },
  ): Promise<Organization> => {
    const response = await apiClient.post(`/organizations/${orgId}/branches`, branch);
    return toOrganization(response.data);
  },
};
