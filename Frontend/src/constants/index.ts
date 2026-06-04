// ===== Route Paths =====
export const ROUTES = {
  LOGIN: '/login',
  // REGISTER: '/register',
  DASHBOARD: '/dashboard',
  TICKETS: '/all-tickets',
  REPLY_TICKETS: '/reply-tickets',
  TICKET_CREATE: '/tickets/create',
  TICKET_DETAIL: '/id',
  CATEGORIES: '/categories',
  ROLES: '/roles',
  OPEN_TICKETS: '/open-tickets',
  IN_PROGRESS_TICKETS: '/in-progress-tickets',
  CLOSE_TICKETS: '/close-tickets',
  SETTINGS: '/settings',
  LOGOUT: '/logout',
  FORBIDDEN: '/403',
  NOT_FOUND: '/404',
  UNDERDEV: '/underdev',
} as const;

// ===== Permission Keys =====
export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: 'dashboard:view',

  // Tickets
  TICKET_VIEW_ALL: 'ticket:view_all',
  TICKET_MANAGE: 'ticket:manage',
  TICKET_VIEW_OWN: 'ticket:view_own',
  TICKET_CREATE: 'ticket:create',

  // Categories
  CATEGORY_MANAGE: 'category:manage',

  // Roles
  ROLES_MANAGE: 'roles:manage',

  // Settings
  SETTINGS_VIEW: 'settings:view',
  SETTINGS_EDIT: 'settings:edit',
} as const;

// ===== All Permissions (สำหรับ Super Admin) =====
export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

// ===== Default Roles =====
export const DEFAULT_ROLES = {
  SUPER_ADMIN: 'superadmin',
  ADMIN: 'admin',
  USER: 'user',
} as const;

// ===== Role Permission Mapping =====
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  [DEFAULT_ROLES.SUPER_ADMIN]: ALL_PERMISSIONS,
  [DEFAULT_ROLES.ADMIN]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.TICKET_VIEW_ALL,
    PERMISSIONS.TICKET_MANAGE,
    PERMISSIONS.CATEGORY_MANAGE,
    PERMISSIONS.ROLES_MANAGE,
    PERMISSIONS.SETTINGS_VIEW,
  ],
  [DEFAULT_ROLES.USER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.TICKET_VIEW_OWN,
    PERMISSIONS.TICKET_CREATE,
  ],
};

// ===== Menu Keys =====
export const MENU_KEYS = {
  DASHBOARD: 'dashboard',
  TICKETS: 'tickets',
  REPLY_TICKETS: 'reply_tickets',
  CATEGORIES: 'categories',
  ROLES: 'roles',
  SETTINGS: 'settings',
  LOGOUT: 'logout',
} as const;

// ===== API Endpoints =====
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    ADMIN_LOGIN: '/admin/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh-token',
    ME: '/auth/me',
    ADMIN_ME: '/admin/me',
    // REGISTER: '/auth/register',
  },
  TICKETS: {
    MY: '/ticket/my/',
    MY_DASHBOARD: '/ticket/my/dashboard',
    MY_DETAIL: (id: string) => `/ticket/my/${id}`,
    MY_HISTORY: (id: string) => `/ticket/my/${id}/history`,
    ADMIN: '/ticket/admin/',
    ADMIN_DASHBOARD: '/admin/dashboard/',
    ADMIN_DETAIL: (id: string) => `/ticket/admin/${id}`,
    ADMIN_HISTORY: (id: string) => `/ticket/admin/${id}/history`,
    BULK_UPDATE: '/ticket/admin/bulk-update-status',
  },
  CATEGORIES: {
    LIST: '/category/',
    CREATE: '/admin/category/create-category',
    DETAIL: (id: string) => `/category/${id}`,
    UPDATE: (id: string) => `/admin/category/update-category/${id}`,
    DELETE: (id: string) => `/admin/category/delete-category/${id}`,
  },
  ROLES: {
    LIST: '/roles',
    CREATE: '/roles',
    DETAIL: (id: string) => `/roles/${id}`,
  },
  USERS: {
    ADMIN_LIST: '/admin/show-users',
  },
  SETTINGS: {
    GET: '/settings',
    UPDATE: '/settings',
  },
} as const;

// ===== Query Keys =====
export const QUERY_KEYS = {
  DASHBOARD_SUMMARY: ['dashboard', 'summary'],
  TICKETS: ['tickets'],
  TICKET_DETAIL: (id: string) => ['tickets', id],
  TICKET_HISTORY: (id: string) => ['tickets', id, 'history'],
  CATEGORIES: ['categories'],
  SETTINGS: ['settings'],
} as const;

// ===== Date Formats =====
export const DATE_FORMAT = {
  DISPLAY: 'DD/MM/YYYY',
  DISPLAY_TIME: 'DD/MM/YYYY HH:mm',
  DISPLAY_FULL: 'DD/MM/YYYY HH:mm:ss',
  API: 'YYYY-MM-DD',
  API_TIME: 'YYYY-MM-DDTHH:mm:ss',
} as const;

// ===== Pagination Defaults =====
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  // flexible size
  PAGE_SIZE_OPTIONS: ['10', '20', '50', '100', 'All']
} as const;

// ===== Status Labels =====
export const STATUS_LABELS: Record<string, string> = {
  active: 'ใช้งาน',
  inactive: 'ไม่ใช้งาน',
  pending: 'รอดำเนินการ',
};

// ===== Status Colors =====
export const STATUS_COLORS: Record<string, string> = {
  active: 'success',
  inactive: 'error',
  pending: 'warning',
};
