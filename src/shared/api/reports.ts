import { isAxiosError } from 'axios';
import { apiClient } from '@/shared/api/client';
import type { GlobalDashboardStats } from '@/shared/types';

const EMPTY_STATS: GlobalDashboardStats = {
  totalOrganizations: 0,
  activeOrganizations: 0,
  suspendedOrganizations: 0,
  totalUsers: 0,
  totalDeals: 0,
  totalRevenue: 0,
  totalClients: 0,
  orgsByTier: [],
  recentActivity: [],
  monthlyGrowth: [],
  topOrganizations: [],
};

export const reportsApi = {
  globalDashboard: async (): Promise<GlobalDashboardStats> => {
    try {
      const { data } = await apiClient.get<GlobalDashboardStats>('/admin/reports/dashboard', {
        silent: true,
      } as never);
      return { ...EMPTY_STATS, ...data };
    } catch (err) {
      if (isAxiosError(err) && (err.response?.status === 404 || err.response?.status === 501)) {
        return EMPTY_STATS;
      }
      throw err;
    }
  },
};
