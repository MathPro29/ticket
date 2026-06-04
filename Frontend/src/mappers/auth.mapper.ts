import { ROLE_PERMISSIONS } from '@/constants';
import type { User } from '@/types';
import type { BackendUser } from '@/api/auth.api';

// Mapper layer: backend user DTO -> frontend auth user model.
export function mapUser(user: BackendUser): User {
  const roleName = user.role || 'user';
  const permissions = ROLE_PERMISSIONS[roleName] || [];

  return {
    id: String(user.id),
    username: user.email,
    email: user.email,
    fullName: `${user.firstName} ${user.lastName}`.trim(),
    status: 'active',
    roles: [
      {
        id: roleName,
        name: roleName,
        permissions,
      },
    ],
    permissions,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
