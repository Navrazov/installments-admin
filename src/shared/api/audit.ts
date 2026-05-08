import { isAxiosError } from 'axios';
import { apiClient } from '@/shared/api/client';
import { toAuditLog } from '@/shared/lib/transform';
import type {
  AuditEntityType,
  AuditLog,
  PaginatedResponse,
  PaginationParams,
} from '@/shared/types';

export interface AuditFilters extends PaginationParams {
  organizationId?: string;
  userId?: string;
  entityType?: AuditEntityType;
  dateFrom?: string;
  dateTo?: string;
}

const emptyPage = <T,>(params?: AuditFilters): PaginatedResponse<T> => ({
  data: [],
  total: 0,
  page: params?.page ?? 1,
  limit: params?.limit ?? 25,
  totalPages: 0,
});

const isMissingEndpoint = (err: unknown): boolean =>
  isAxiosError(err) && (err.response?.status === 404 || err.response?.status === 501);

export const auditApi = {
  getAll: async (params?: AuditFilters): Promise<PaginatedResponse<AuditLog>> => {
    try {
      const { data } = await apiClient.get('/admin/audit', { params, silent: true } as never);
      const items = Array.isArray(data?.logs) ? data.logs : Array.isArray(data?.data) ? data.data : [];
      const total = data?.total ?? items.length;
      const page = params?.page ?? 1;
      const limit = params?.limit ?? 25;
      return {
        data: items.map(toAuditLog),
        total,
        page,
        limit,
        totalPages: limit > 0 ? Math.ceil(total / limit) : 0,
      };
    } catch (err) {
      if (isMissingEndpoint(err)) return emptyPage<AuditLog>(params);
      throw err;
    }
  },

  getRecent: async (limit = 20): Promise<AuditLog[]> => {
    try {
      const { data } = await apiClient.get('/admin/audit/recent', { params: { limit }, silent: true } as never);
      const items = Array.isArray(data) ? data : Array.isArray(data?.logs) ? data.logs : [];
      return items.map(toAuditLog);
    } catch (err) {
      if (isMissingEndpoint(err)) return [];
      throw err;
    }
  },
};
