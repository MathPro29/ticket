import { useMemo, useEffect, useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { Layout, Menu, Breadcrumb, Avatar, Dropdown, theme, Button } from 'antd';
import Searchbar from '@/components/global/Searchbar';
import type { MenuProps } from 'antd';
import { sample_data } from '@/app/data/SampleData';
import { useQueryClient } from '@tanstack/react-query';
import NewTicketModal from '@/components/features/NewTicketModal';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useAuthStore, useUIStore, useAppStore } from '@/store';
import { menuConfig } from '@/routes';
import { filterMenuByPermissions, getInitials } from '@/utils';
import type { MenuItem } from '@/types';
import { ROLE_PERMISSIONS, ROUTES, MENU_KEYS } from '@/constants';

const { Header, Sider, Content } = Layout;

export function AdminLayout() {
  const handleCloseNewTicket = () => setShowNewTicketModal(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const queryClient = useQueryClient();
  
   const handleCreateTicket = (values: any) => {
    // 1. จำลองการสร้าง ID และ Ticket Number ใหม่
    const newId = sample_data.length > 0 ? Math.max(...sample_data.map(t => t.id)) + 1 : 1;
    const padNumber = String(newId).padStart(4, '0');
    const ticketNo = `CS-${padNumber}`;
    // 2. สร้างก้อนข้อมูล Ticket ใหม่
    const newTicket = {
      id: newId,
      ticketNo,
      title: values.title,
      description: values.description,
      status: 'Open', // เริ่มต้นสถานะเป็น Open เสมอ
      priority: values.priority,
      category: values.category,
      customer: currentUser?.fullName || 'Anonymous Customer', // ผู้เปิดตั๋ว
      created_at: new Date().toISOString().split('T')[0], // วันที่ปัจจุบัน
    };
    // 3. ทำการ Push เข้าไปใน sample_data (Mock Array)
    // หมายเหตุ: เนื่องจาก sample_data ถูกประกาศแบบ 'as const' ใน SampleData.tsx
    // คุณสามารถ cast มันเป็น any เพื่อ push ข้อมูลใหม่เข้าไปได้ครับ
    (sample_data as any).push(newTicket);
    console.log('Ticket Created Successfully:', newTicket);
    // 4. สั่งให้ TanStack Query ล้าง Cache เพื่อให้หน้า All Tickets และ Reply Tickets แสดงตั๋วใหม่นี้
    queryClient.invalidateQueries();
    // 5. ปิด Modal
    setShowNewTicketModal(false);
  };


  const currentUser = useAuthStore((state) => state.currentUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const breadcrumbs = useAppStore((state) => state.breadcrumbs);

  // Sync user permissions in localStorage store with the latest ROLE_PERMISSIONS definition
  useEffect(() => {
    if (currentUser) {
      const userRole = currentUser.roles?.[0]?.name;
      if (userRole) {
        const latestPermissions = ROLE_PERMISSIONS[userRole] || [];
        const currentPermissions = useAuthStore.getState().permissions;
        if (JSON.stringify(currentPermissions) !== JSON.stringify(latestPermissions)) {
          useAuthStore.getState().updatePermissions(latestPermissions);
        }
      }
    }
  }, [currentUser]);

  // Filter menu by permission
  const filteredMenu = useMemo(
    () => filterMenuByPermissions(menuConfig),
    [currentUser?.permissions]
  );

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  // แก้ไข: แยกปุ่ม Logout ออกจากเมนูนำทางหลัก เพื่อจัดตำแหน่งให้อยู่ล่างสุด
  const { mainMenuItems, logoutMenuItem } = useMemo(() => {
    const mapItems = (items: MenuItem[]): any[] => {
      return items.map((item) => {
        return {
          key: item.path || item.key,
          label: item.label,
          icon: item.icon,
          type: item.type,
          children: item.children ? mapItems(item.children) : undefined,
        };
      });
    };

    // กรองเมนูหลักโดยนำ Logout ออก
    const mainItems = filteredMenu.filter((item) => item.key !== MENU_KEYS.LOGOUT);
    // ดึงเฉพาะเมนู Logout ออกมา
    const logoutItem = filteredMenu.find((item) => item.key === MENU_KEYS.LOGOUT);

    return {
      mainMenuItems: mapItems(mainItems),
      logoutMenuItem: logoutItem ? mapItems([logoutItem]) : [],
    };
  }, [filteredMenu, sidebarCollapsed]);

  // Breadcrumbs items for antd (Auto-detects from active path or uses overridden store breadcrumbs)
  const antdBreadcrumbs = useMemo(() => {
    if (breadcrumbs && breadcrumbs.length > 0) {
      return breadcrumbs.map((b) => ({
        title: b.path ? <Link to={b.path}>{b.title}</Link> : b.title,
      }));
    }
    // Fallback: หาชื่อเมนูจากเมนูระบบหลักด้วย path ปัจจุบัน
    const findLabel = (items: MenuItem[], path: string): string | null => {
      for (const item of items) {
        if (item.path === path) return item.label;
        if (item.children) {
          const label = findLabel(item.children, path);
          if (label) return label;
        }
      }
      return null;
    };
    const title = findLabel(menuConfig, location.pathname) || 'Dashboard';
    return [{ title }];
  }, [breadcrumbs, location.pathname]);

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: 'โปรไฟล์',
      icon: <UserOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'ออกจากระบบ',
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <Layout className="h-screen overflow-hidden z-50">
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        theme="dark"
        className="shadow-sm"
        width={260}
      >
        {/* แก้ไข: ใช้ flex flex-col h-full เพื่อจัดให้เมนูหลักอยู่บน และปุ่ม Logout ถูกดันไปล่างสุด */}
        <div className="flex flex-col h-full overflow-hidden sticky top-0">
          <div className="h-16 flex items-center justify-center border-b border-gray-200 px-4 ">
            <span
              className="font-bold text-lg text-black cursor-pointer hover:text-primary transition-all duration-200"
              onClick={() => navigate('/dashboard')}
            >
              {sidebarCollapsed ? 'TT' : 'TickTrack'}
              <span className="text-black block text-sm  text-gray-500 font-light text-left ">
                {sidebarCollapsed ? '' : 'Admin Dashboard'}
              </span>
            </span>
          </div>

          {/* เมนูหลักนำทาง (ยืดเต็มพื้นที่และ Scroll ได้ถ้ามีเมนูเยอะ) */}
          <div className="flex-1 overflow-y-auto py-2">
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={[location.pathname]}
              items={mainMenuItems}
              onClick={({ key }) => {
                navigate(key);
              }}
              className="border-none"
            />
          </div>

          {/* เมนู Logout จัดวางอยู่ล่างสุด */}
          <div className="border-t border-gray-800 py-2">
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={[location.pathname]}
              items={logoutMenuItem}
              onClick={({ key }) => {
                if (key === ROUTES.LOGOUT || key === MENU_KEYS.LOGOUT) {
                  handleLogout();
                }
              }}
              className="border-none menu-logout"
            />
          </div>
        </div>
      </Sider>

      <Layout className="h-screen flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          style={{ background: token.colorBgContainer }}
          className="h-16 px-6 flex items-center justify-between border-b border-gray-200 shadow-sm shrink-0"
        >
          <div className="flex items-center gap-4">
            <Button
              type="text"
              icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleSidebar}
              className="text-lg w-10 h-10 flex items-center justify-center"
            />
            <div className="hidden md:block">
              <Breadcrumb items={antdBreadcrumbs} />
            </div>
            {/* KEY : SEARCH BAR  */}
            <Searchbar />
          </div>

          {/* Right Section: Notification & Profile */}
          <div className="flex items-center gap-4">
            {/* KEY : NOTI ICON */}
            <Button
              type="text"
              icon={<BellOutlined />}
              className="text-lg w-10 h-10 flex items-center justify-center rounded-full"
            />

            {/* KEY : BUTTON CREATE NEW TICKET  */}
            <Button
              id="btn-create-ticket"
              icon={<PlusOutlined />}
              className="text-md justify-center w-30 h-10 "
              onClick={() => setShowNewTicketModal(true)}
            >
              New Ticket
            </Button>
            <NewTicketModal
              open={showNewTicketModal}
              onClose={handleCloseNewTicket}
              onCreate={handleCreateTicket}
            />


            {/* User Menu */}
            <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
              {/* username and role on the left */}
              <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                <div className="hidden sm:block text-right leading-tight">
                  <div className="text-sm font-medium text-gray-800">
                    {currentUser?.fullName || 'User'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {currentUser?.roles?.[0]?.name || ''}
                  </div>
                </div>
                <Avatar
                  style={{ backgroundColor: token.colorPrimary }}
                  className="flex items-center justify-center"
                >
                  {currentUser ? getInitials(currentUser.fullName) : 'U'}
                </Avatar>
              </div>
            </Dropdown>
          </div>
        </Header>

        {/* Content */}
        <Content className="mx-6 mb-6 mt-0 px-6 pb-6 pt-0 min-h-[280px] overflow-y-auto flex-1">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
