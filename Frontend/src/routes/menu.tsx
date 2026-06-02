import type { ReactNode } from 'react';
import {
  ArrowRightOnRectangleIcon,
  Cog6ToothIcon,
  RectangleStackIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  SwatchIcon,
} from '@heroicons/react/24/outline';
import { SendOutlined } from '@ant-design/icons';
import { ROUTES, PERMISSIONS, MENU_KEYS } from '@/constants';
import type { MenuItem } from '@/types';

/**
 * Sidebar Menu Config
 *
 * ลำดับของ array = ลำดับการแสดงผลใน sidebar
 * ระบบจะ filter ตาม user permissions อัตโนมัติ
 * requiredPermissions เป็น undefined หรือ [] = ทุก role เห็น
 */
export const menuConfig: MenuItem[] = [
  {
    key: 'grp-main',
    label: 'MAIN MENU',
    type: 'group',
  },
  {
    key: MENU_KEYS.DASHBOARD,
    label: 'Dashboard',
    icon: <Squares2X2Icon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.DASHBOARD,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    key: MENU_KEYS.TICKETS,
    label: 'All Tickets',
    icon: <RectangleStackIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.TICKETS,
  },
  {
    key: MENU_KEYS.REPLY_TICKETS,
    label: 'Reply Tickets',
    icon: <SendOutlined className="w-5 h-5" /> as ReactNode,
    path: ROUTES.REPLY_TICKETS,
  },
  {
    key: 'grp-management',
    label: 'MANAGEMENT',
    type: 'group',
  },
  {
    key: MENU_KEYS.CATEGORIES,
    label: 'Categories',
    icon: <SwatchIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.CATEGORIES,
    requiredPermissions: [PERMISSIONS.CATEGORY_MANAGE],
  },
  {
    key: MENU_KEYS.ROLES,
    label: 'Roles',
    icon: <ShieldCheckIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.ROLES,
    requiredPermissions: [PERMISSIONS.ROLES_MANAGE],
  },
  {
    key: MENU_KEYS.SETTINGS,
    label: 'Settings',
    icon: <Cog6ToothIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.SETTINGS,
    requiredPermissions: [PERMISSIONS.SETTINGS_VIEW],
  },
  {
    key: MENU_KEYS.LOGOUT,
    label: 'Logout',
    icon: <ArrowRightOnRectangleIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.LOGOUT,
  },
];
