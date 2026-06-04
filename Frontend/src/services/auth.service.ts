import { authApi } from '@/api/auth.api';
import { mapUser } from '@/mappers/auth.mapper';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User,
} from '@/types';

// Service layer: login flow combines token request + profile request.
export const authService = {
  async login(data: LoginRequest, isAdmin = true): Promise<LoginResponse> {
    const loginResponse = await authApi.login(data, isAdmin);
    const tokenPayload = loginResponse.data.data;

    const meResponse = await authApi.getMe(isAdmin, tokenPayload.accessToken);

    return {
      accessToken: tokenPayload.accessToken,
      refreshToken: tokenPayload.refreshToken,
      user: mapUser(meResponse.data.data),
    };
  },

  async register(data: RegisterRequest): Promise<User> {
    const response = await authApi.register(data);
    return mapUser(response.data.data);
  },

  async getMe(isAdmin = true): Promise<User> {
    const response = await authApi.getMe(isAdmin);
    return mapUser(response.data.data);
  },

  async logout(): Promise<void> {
    return Promise.resolve();
  },
};
