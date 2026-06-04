import { create } from 'zustand';
import type { AuthState, LoginResponse } from '@/types';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getCookie, setCookie, eraseCookie } from '@/utils';

// Helper to remove any leftover localStorage items
try {
  localStorage.removeItem('hr-auth-storage');
  localStorage.removeItem('ticktrack-storage');
} catch (e) {
  console.error('Failed to clean up localStorage:', e);
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      roles: [],
      permissions: [],
      isAuthenticated: false,
      accessToken: getCookie('accessToken') || null,

      setAuth: (data: LoginResponse) => {
        // Store access token in cookie with 7 days expiration
        setCookie('accessToken', data.accessToken, 7);
        set({
          currentUser: data.user,
          roles: data.user.roles.map((r) => r.name),
          permissions: data.user.permissions,
          isAuthenticated: true,
          accessToken: data.accessToken,
        });
      },

      clearAuth: () => {
        // Remove access token from cookie
        eraseCookie('accessToken');
        try {
          localStorage.removeItem('hr-auth-storage');
          localStorage.removeItem('ticktrack-storage');
          sessionStorage.removeItem('hr-auth-storage');
          sessionStorage.removeItem('ticktrack-storage');
        } catch (e) {
          console.error(e);
        }
        set({
          currentUser: null,
          roles: [],
          permissions: [],
          isAuthenticated: false,
          accessToken: null,
        });
      },

      updatePermissions: (permissions: string[]) => {
        set({ permissions });
      },
    }),
    {
      name: 'ticktrack-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        currentUser: state.currentUser,
        roles: state.roles,
        permissions: state.permissions,
        isAuthenticated: state.isAuthenticated,
        // Do not persist accessToken in sessionStorage since it's in cookies
      }),
    }
  )
);
