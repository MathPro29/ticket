import apiClient from './client';
import { API_ENDPOINTS } from '@/constants';
import type { ApiResponse, LoginRequest, RegisterRequest } from '@/types';

export type AuthTokenPayload = {
  accessToken: string;
  refreshToken?: string;
  role: string;
};

export type BackendUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
};

function loginEndpoint(isAdmin: boolean) {
  return isAdmin ? API_ENDPOINTS.AUTH.ADMIN_LOGIN : API_ENDPOINTS.AUTH.LOGIN;
}

function meEndpoint(isAdmin: boolean) {
  return isAdmin ? API_ENDPOINTS.AUTH.ADMIN_ME : API_ENDPOINTS.AUTH.ME;
}

// API layer: auth HTTP calls only.
export const authApi = {
  async login(data: LoginRequest, isAdmin: boolean) {
    return apiClient.post<ApiResponse<AuthTokenPayload>>(loginEndpoint(isAdmin), data);
  },

  async register(data: RegisterRequest) {
    return apiClient.post<ApiResponse<BackendUser>>('/auth/register', data);
  },

  async getMe(isAdmin: boolean, accessToken?: string) {
    return apiClient.get<ApiResponse<BackendUser>>(meEndpoint(isAdmin), {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    });
  },
};
