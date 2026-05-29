import { useMemo, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { Layout, Menu, Breadcrumb, Avatar, Dropdown, theme, Button, Input } from 'antd';
import type { MenuProps } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  SearchOutlined,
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
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();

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

  const antdMenuItems = useMemo(() => {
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
    return mapItems(filteredMenu);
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
    <Layout className="min-h-screen z-50">
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        theme="dark"
        className="shadow-sm"
        width={260}
      >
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
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={antdMenuItems}
          onClick={({ key }) => {
            if (key === ROUTES.LOGOUT || key === MENU_KEYS.LOGOUT) {
              handleLogout();
            } else {
              navigate(key);
            }
          }}
          className="border-none"
        />
      </Sider>

      <Layout>
        {/* Header */}
        <Header
          style={{ background: token.colorBgContainer }}
          className="h-16 px-6 flex items-center justify-between border-b border-gray-200 shadow-sm"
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
            <Input
              placeholder="Search anything..."
              prefix={<SearchOutlined className="text-gray-400 mr-1" />}
              className="w-96 focus-within:w-110 transition-all duration-300 hidden sm:flex items-center ml-4 bg-gray-50 hover:bg-gray-100 focus-within:bg-white border-gray-200 focus-within:border-[#6647f0] focus-within:shadow-sm rounded-full py-1.5 px-4"
            />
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
            >
              New Ticket
            </Button>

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
        <Content className="m-6 p-6 min-h-[280px]">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
