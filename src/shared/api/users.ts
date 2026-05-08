import { apiClient } from '@/shared/api/client';
import { toUser } from '@/shared/lib/transform';
import { normalizeRole } from '@/shared/lib/roles';
import type {
  InvitePartnerRequest,
  PaginatedResponse,
  PaginationParams,
  User,
  UserRole,
} from '@/shared/types';

export interface UserFilters extends PaginationParams {
  role?: UserRole | string;
  status?: string;
  organizationId?: string;
}

interface BackendUserListResponse {
  users: unknown[];
  total: number;
}

const buildListParams = (params?: UserFilters) => {
  if (!params) return params;
  const out: Record<string, unknown> = { ...params };
  if (params.role) out.role = normalizeRole(params.role);
  if (params.status) {
    // Backend uses isActive flag rather than a status enum.
    out.isActive = params.status.toUpperCase() === 'ACTIVE';
    delete out.status;
  }
  return out;
};

export const usersApi = {
  getAll: async (params?: UserFilters): Promise<PaginatedResponse<User>> => {
    const { data } = await apiClient.get<BackendUserListResponse>('/users', {
      params: buildListParams(params),
    });
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 20;
    return {
      data: (data.users ?? []).map(toUser),
      total: data.total ?? 0,
      page,
      limit,
      totalPages: limit > 0 ? Math.ceil((data.total ?? 0) / limit) : 0,
    };
  },

  getById: async (id: string): Promise<User> => {
    const { data } = await apiClient.get(`/users/${id}`);
    return toUser(data);
  },

  invite: async (data: InvitePartnerRequest): Promise<User> => {
    const response = await apiClient.post('/users/invite', {
      ...data,
      role: 'admin_partner',
    });
    return toUser(response.data?.user ?? response.data);
  },

  update: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await apiClient.patch(`/users/${id}`, data);
    return toUser(response.data);
  },

  deactivate: async (id: string): Promise<User> => {
    const response = await apiClient.delete(`/users/${id}`);
    return toUser(response.data);
  },

  activate: async (id: string): Promise<User> => {
    const response = await apiClient.post(`/users/${id}/activate`);
    return toUser(response.data);
  },
};
