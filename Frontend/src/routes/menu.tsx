import type { ReactNode } from 'react';
import {
  TicketIcon,
  Cog6ToothIcon,
  Squares2X2Icon,
  RectangleStackIcon,
  CheckCircleIcon,
  EnvelopeOpenIcon,
  ChartPieIcon,
  SwatchIcon,
  ShieldCheckIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { ROUTES, PERMISSIONS, MENU_KEYS } from '@/constants';
import type { MenuItem } from '@/types';

/**
 * Sidebar Menu Config
 *
 * ลำดับของ array = ลำดับการแสดงผลใน sidebar
 * ระบบจะ filter ตาม user permissions อัตโนมัติ
 * requiredPermissions เป็น undefined หรือ [] = ทุก role เห็น
 *
 * วิธีเพิ่ม menu ใหม่:
 * 1. เพิ่ม MENU_KEYS ใน src/constants/index.ts
 * 2. เพิ่ม item ที่นี่ ระบุ key, label, icon, path, requiredPermissions
 * 3. ถ้าเป็น submenu ให้ใส่ใน children array
 */
export const menuConfig: MenuItem[] = [

  // === SuperAdmin ===
  // if collapse navbar show only icon
  // if expand navbar show label
  
   {
    key: 'grp-manage',
    label: 'MAIN MENU',
    type: 'group',
  },
  // ===== แดชบอร์ด =====
  {
    key: MENU_KEYS.DASHBOARD,
    label: 'Dashboard',
    icon: <Squares2X2Icon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.DASHBOARD,
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
  },

  // ===== จัดการทิคเก็ต =====
  {
    key: MENU_KEYS.TICKETS,
    label: 'All Tickets',
    icon: <RectangleStackIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.TICKETS,
    // ถ้าไม่มี requiredPermissions แปลว่าทุกคนที่มีสิทธิ์เห็นเมนูนี้ (แต่ต้องผ่าน Route Guard อีกที)
  },

   // ===== จัดการทิคเก็ตของฉัน =====
  {
    key: MENU_KEYS.MY_TICKETS,
    label: 'My Tickets',
    icon: <TicketIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.MY_TICKETS,
    // ถ้าไม่มี requiredPermissions แปลว่าทุกคนที่มีสิทธิ์เห็นเมนูนี้ (แต่ต้องผ่าน Route Guard อีกที)
  },

  // ===== หัวข้อ Status ===== 
  {
    key: 'grp-status',
    label: 'STATUS',
    type: 'group',
  },

  // ===== Open =====
  {
    key: 'open',
    label: 'Open',
    icon: <EnvelopeOpenIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.OPEN_TICKETS,
  },

   // ===== In Progress =====
  {
    key: 'in_progress',
    label: 'In Progress',
    icon: <ChartPieIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.IN_PROGRESS_TICKETS,
  },

   // ===== Closed =====
  {
    key: 'closed',
    label: 'Closed',
    icon: <CheckCircleIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.CLOSE_TICKETS,
  },

  // ===== หัวข้อ Management ===== 
  {
    key: 'grp-manage',
    label: 'MANAGEMENT',
    type: 'group',
  },

  // ===== จัดการหมวดหมู่ =====
  {
    key: MENU_KEYS.CATEGORIES,
    label: 'Categories',
    icon: <SwatchIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.CATEGORIES,
    requiredPermissions: [PERMISSIONS.CATEGORY_MANAGE],
  },

  // ===== จัดการ Roles =====
  {
    key: MENU_KEYS.ROLES,
    label: 'Roles',
    icon: <ShieldCheckIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.ROLES,
    requiredPermissions: [PERMISSIONS.ROLES_MANAGE],
  },

  // ===== ตั้งค่าระบบ =====
  {
    key: MENU_KEYS.SETTINGS,
    label: 'Settings',
    icon: <Cog6ToothIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.SETTINGS,
    requiredPermissions: [PERMISSIONS.SETTINGS_VIEW],
  },

  // ===== LOGOUT =====
  {
    key: MENU_KEYS.LOGOUT,
    label: 'Logout',
    icon: <ArrowRightOnRectangleIcon className="w-5 h-5" /> as ReactNode,
    path: ROUTES.LOGOUT,
  }
];
