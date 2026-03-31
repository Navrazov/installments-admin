import { apiClient } from '@/shared/api/client';
import type { AuditLog, PaginatedResponse, PaginationParams, AuditEntityType } from '@/shared/types';

export interface AuditFilters extends PaginationParams {
  organizationId?: string;
  userId?: string;
  entityType?: AuditEntityType;
  dateFrom?: string;
  dateTo?: string;
}

export const auditApi = {
  getAll: async (params?: AuditFilters): Promise<PaginatedResponse<AuditLog>> => {
    const response = await apiClient.get('/admin/audit', { params });
    return response.data;
  },

  getRecent: async (limit: number = 20): Promise<AuditLog[]> => {
    const response = await apiClient.get('/admin/audit/recent', { params: { limit } });
    return response.data;
  },
};
