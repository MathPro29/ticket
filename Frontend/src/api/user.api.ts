import apiClient from './client';
import { API_ENDPOINTS } from '@/constants';
import type { ApiResponse } from '@/types';

export type AdminUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

// API layer: user HTTP calls only.
export const userApi = {
  async listAdminUsers() {
    return apiClient.get<ApiResponse<AdminUser[]>>(API_ENDPOINTS.USERS.ADMIN_LIST);
  },
};
