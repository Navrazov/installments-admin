import { apiClient } from '@/shared/api/client';
import type { GlobalDashboardStats } from '@/shared/types';

export const reportsApi = {
  globalDashboard: async (): Promise<GlobalDashboardStats> => {
    const response = await apiClient.get('/admin/reports/dashboard');
    return response.data;
  },
};
