import { useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Grid, Drawer, Button, Badge, ConfigProvider, Typography } from 'antd';
import {
  DashboardOutlined, TeamOutlined, BankOutlined, FileTextOutlined,
  DollarOutlined, SettingOutlined, UserOutlined, LogoutOutlined,
  MenuOutlined, LockOutlined, DownOutlined, CalendarOutlined, ToolOutlined, NotificationOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES, ROLE_LABEL } from '../constants/roles';
import { useApi } from '../hooks/useApi';
import { dashboardApi } from '../features/dashboard/api/dashboard.api';
import BrandLogo from '../components/BrandLogo';
import ErrorBoundary from '../components/ErrorBoundary';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

/** Nhãn menu kèm số đếm việc cần xử lý */
const withBadge = (label, count) => (count
  ? (
    <span style={{ display: 'inline-flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
      {label}<Badge count={count} size="small" style={{ boxShadow: 'none' }} />
    </span>
  )
  : label);

/** Menu chuẩn — hỗ trợ đầy đủ các phân hệ mới của Backend v3.0 */
const buildMenu = (role, counts = {}) => {
  const items = [
    { key: '/admin/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/admin/students', icon: <TeamOutlined />, label: 'Sinh viên' },
    {
      key: 'rooms', icon: <BankOutlined />, label: 'Cơ sở vật chất',
      children: [
        { key: '/admin/buildings', label: 'Tòa nhà' },
        { key: '/admin/rooms', label: 'Phòng' },
      ],
    },
    {
      key: 'residency', icon: <FileTextOutlined />, label: 'Tuyển sinh & Lưu trú',
      children: [
        { key: '/admin/periods', icon: <CalendarOutlined />, label: 'Đợt đăng ký' },
        { key: '/admin/applications', label: withBadge('Duyệt đơn đăng ký', counts.applications) },
        { key: '/admin/contracts', label: 'Hợp đồng & Hoàn cọc' },
      ],
    },
    {
      key: 'requests_group', icon: <ToolOutlined />, label: 'Hỗ trợ & Thông báo',
      children: [
        { key: '/admin/requests', label: 'Phiếu yêu cầu SV' },
        { key: '/admin/notifications', label: 'Bảng tin KTX' },
      ],
    },
    {
      key: 'fees', icon: <DollarOutlined />, label: 'Tài chính',
      children: [
        { key: '/admin/utility-readings', label: 'Chỉ số điện nước' },
        { key: '/admin/invoices', label: 'Hóa đơn' },
        { key: '/admin/payments', label: 'Thu chi & Hoàn cọc' },
      ],
    },
  ];

  if (role === ROLES.ADMIN) {
    items.push({
      key: 'system', icon: <SettingOutlined />, label: 'Hệ thống',
      children: [
        { key: '/admin/users', label: 'Tài khoản' },
      ],
    });
  }
  return items;
};

/** Mục menu cha chứa đường dẫn đang mở — để submenu tự bung đúng chỗ */
const parentKeyOf = (items, path) =>
  items.find((it) => it.children?.some((c) => c.key === path))?.key;

const MENU_THEME = {
  components: {
    Menu: {
      itemSelectedBg: 'var(--brand-soft)',
      subMenuItemBg: '#FFFFFF',
      itemSelectedColor: 'var(--brand)',
      activeBarWidth: 0,
      itemMarginInline: 12,
      itemMarginBlock: 4,
      itemBorderRadius: 8,
      itemHeight: 40,
      fontSize: 14,
    },
  },
};

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const screens = useBreakpoint();
  const isMobile = !screens.lg;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: summary } = useApi(() => dashboardApi.getSummary(), []);
  const menuItems = buildMenu(user?.role, {
    applications: summary?.pendingApplications,
  });

  // Trang chi tiết (VD /admin/invoices/:id) vẫn sáng mục cha
  const selectedKey = location.pathname.split('/').slice(0, 3).join('/');
  const openKey = parentKeyOf(menuItems, selectedKey);

  const handleMenuClick = ({ key }) => {
    navigate(key);
    setDrawerOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const menu = (
    <ConfigProvider theme={MENU_THEME}>
      <Menu
        key={openKey || 'root'}
        mode="inline"
        selectedKeys={[selectedKey]}
        defaultOpenKeys={openKey ? [openKey] : []}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ borderInlineEnd: 0, paddingBlock: 12 }}
      />
    </ConfigProvider>
  );

  return (
    <Layout style={{ minHeight: '100vh', background: 'var(--layout-bg)' }}>
      <Header
        className="glass-header"
        style={{
          height: 68,
          lineHeight: 'normal',
          padding: isMobile ? '0 16px' : '0 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          borderBottom: '1px solid var(--line)',
          position: 'sticky',
          top: 0,
          zIndex: 20,
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, cursor: 'pointer' }}
          onClick={() => navigate('/admin/dashboard')}
        >
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                setDrawerOpen(true);
              }}
              style={{ marginRight: -4 }}
            />
          )}
          <BrandLogo size={38} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.25, whiteSpace: 'nowrap', letterSpacing: '-0.015em', color: 'var(--text-primary)' }}>
              KÝ TÚC XÁ HaUI
            </div>
            {!isMobile && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                Hệ thống Quản lý Ký túc xá • Phân hệ Cán bộ
              </Text>
            )}
          </div>
        </div>

        <Dropdown
          trigger={['hover', 'click']}
          menu={{
            items: [
              { key: 'password', icon: <LockOutlined />, label: 'Đổi mật khẩu', onClick: () => navigate('/admin/change-password') },
              { type: 'divider' },
              { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', danger: true, onClick: handleLogout },
            ],
          }}
        >
          <button type="button" aria-label="Tài khoản" className="admin-user-chip">
            <Avatar
              size={32}
              icon={<UserOutlined />}
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)', fontWeight: 600 }}
            />
            {!isMobile && (
              <div style={{ lineHeight: 1.25, textAlign: 'left' }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{user?.fullName}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 1 }}>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: user?.role === ROLES.ADMIN ? '#4338CA' : 'var(--brand)',
                      background: user?.role === ROLES.ADMIN ? '#EEF2FF' : 'var(--brand-soft)',
                      padding: '1px 6px',
                      borderRadius: 9999,
                      display: 'inline-block',
                    }}
                  >
                    {ROLE_LABEL[user?.role]}
                  </span>
                </div>
              </div>
            )}
            <DownOutlined style={{ fontSize: 10, color: 'var(--text-tertiary)', marginLeft: 4 }} />
          </button>
        </Dropdown>
      </Header>

      <Layout>
        {!isMobile && (
          <Sider
            width={252}
            theme="light"
            style={{
              borderRight: '1px solid var(--line)',
              overflow: 'auto',
              position: 'sticky',
              top: 68,
              height: 'calc(100vh - 68px)',
              background: '#FFFFFF',
            }}
          >
            {menu}
          </Sider>
        )}

        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          placement="left"
          size={260}
          styles={{ body: { padding: 0 } }}
          title="Menu quản trị"
        >
          {menu}
        </Drawer>

        <Content style={{ padding: isMobile ? 16 : '24px 28px', background: 'var(--layout-bg)', minWidth: 0 }}>
          <ErrorBoundary key={location.pathname}><Outlet /></ErrorBoundary>
        </Content>
      </Layout>
    </Layout>
  );
}
