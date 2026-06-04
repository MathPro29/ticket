import { userApi } from '@/api/user.api';
import type { AdminUser } from '@/api/user.api';

// Service layer: user-related use cases consumed by UI components.
export const userService = {
  async listAdminUsers(): Promise<AdminUser[]> {
    const response = await userApi.listAdminUsers();
    return response.data.data || [];
  },
};
