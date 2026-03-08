import { apiClient } from './client';
import type { GlobalDashboardStats } from '../types';

export const reportsApi = {
  globalDashboard: async (): Promise<GlobalDashboardStats> => {
    const response = await apiClient.get('/admin/reports/dashboard');
    return response.data;
  },
};
