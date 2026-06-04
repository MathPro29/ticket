import { dashboardApi } from '@/api/dashboard.api';
import { normalizeDashboardSummary } from '@/mappers/dashboard.mapper';
import type { DashboardSummary } from '@/types';

// Service layer: dashboard use cases consumed by pages and charts.
export const dashboardService = {
  async getSummary(isAdmin: boolean): Promise<DashboardSummary> {
    const response = await dashboardApi.getSummary(isAdmin);
    return normalizeDashboardSummary(response.data.data);
  },
};
