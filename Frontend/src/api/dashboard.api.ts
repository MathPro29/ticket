import apiClient from './client';
import { API_ENDPOINTS } from '@/constants';
import type { ApiResponse, DashboardSummary } from '@/types';

function dashboardEndpoint(isAdmin: boolean) {
  return isAdmin
    ? API_ENDPOINTS.TICKETS.ADMIN_DASHBOARD
    : API_ENDPOINTS.TICKETS.MY_DASHBOARD;
}

// API layer: dashboard HTTP calls only.
export const dashboardApi = {
  async getSummary(isAdmin: boolean) {
    return apiClient.get<ApiResponse<DashboardSummary>>(dashboardEndpoint(isAdmin));
  },
};
