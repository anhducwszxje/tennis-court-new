import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  DashboardOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  LeftOutlined,
  RightOutlined,
  LogoutOutlined,
  BellOutlined,
  SearchOutlined,
  SettingOutlined,
  MenuOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';
import './AdminLayout.css';

/**
 * AdminLayout - Layout chung cho tất cả trang admin.
 * Bao gồm Sidebar navigation + Header bar + Content area.
 */
const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // Menu items cho sidebar
  const menuItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: <DashboardOutlined />,
      path: ROUTES.ADMIN.DASHBOARD,
    },
    {
      key: 'users',
      label: 'Quản lý người dùng',
      icon: <TeamOutlined />,
      path: ROUTES.ADMIN.USERS,
    },
    {
      key: 'courts',
      label: 'Quản lý sân',
      icon: <EnvironmentOutlined />,
      path: ROUTES.ADMIN.COURTS,
    },
    {
      key: 'bookings',
      label: 'Quản lý đặt sân',
      icon: <CalendarOutlined />,
      path: ROUTES.ADMIN.BOOKINGS,
    },
  ];

  // Xác định trang hiện tại để hiển thị breadcrumb & title
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === ROUTES.ADMIN.DASHBOARD) return { title: 'Dashboard', breadcrumb: 'Tổng quan' };
    if (path === ROUTES.ADMIN.USERS) return { title: 'Quản lý người dùng', breadcrumb: 'Người dùng' };
    if (path === ROUTES.ADMIN.COURTS) return { title: 'Quản lý sân', breadcrumb: 'Sân Tennis' };
    if (path === ROUTES.ADMIN.BOOKINGS) return { title: 'Quản lý đặt sân', breadcrumb: 'Đặt sân' };
    return { title: 'Admin', breadcrumb: '' };
  };

  const currentPage = getCurrentPage();

  // Kiểm tra menu item active
  const isActive = (path) => location.pathname === path;

  // Handle logout
  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  // Lấy chữ cái đầu của username
  const getInitial = () => {
    if (user?.firstName) return user.firstName.charAt(0).toUpperCase();
    if (user?.username) return user.username.charAt(0).toUpperCase();
    return 'A';
  };

  return (
    <div className={`admin-layout ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-open' : ''}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar">
        {/* Toggle Button */}
        <div
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Mở rộng' : 'Thu gọn'}
        >
          {collapsed ? <RightOutlined /> : <LeftOutlined />}
        </div>

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎾</div>
          <div className="sidebar-logo-text">
            Tennis<span>Court</span>
          </div>
        </div>

        {/* Menu Section - Main */}
        <div className="sidebar-section">
          <div className="sidebar-section-title">Quản trị</div>
          <nav className="sidebar-menu">
            {menuItems.map((item) => (
              <Link
                key={item.key}
                to={item.path}
                className={`sidebar-menu-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <span className="sidebar-menu-icon">{item.icon}</span>
                <span className="sidebar-menu-label">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Menu Section - Other */}
        <div className="sidebar-section">
          <div className="sidebar-section-title">Khác</div>
          <nav className="sidebar-menu">
            <Link
              to={ROUTES.HOME}
              className="sidebar-menu-item"
              onClick={() => setMobileOpen(false)}
            >
              <span className="sidebar-menu-icon"><HomeOutlined /></span>
              <span className="sidebar-menu-label">Về trang chủ</span>
            </Link>
            <Link
              to={ROUTES.PROFILE}
              className="sidebar-menu-item"
              onClick={() => setMobileOpen(false)}
            >
              <span className="sidebar-menu-icon"><SettingOutlined /></span>
              <span className="sidebar-menu-label">Cài đặt tài khoản</span>
            </Link>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{getInitial()}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.firstName || user?.username || 'Admin'}</div>
              <div className="sidebar-user-role">Quản trị viên</div>
            </div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout}>
            <span className="sidebar-menu-icon"><LogoutOutlined /></span>
            <span className="sidebar-menu-label">Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Content Area */}
      <div className="admin-layout-content">
        {/* Header Bar */}
        <header className="admin-header-bar">
          <div className="admin-header-left">
            {/* Mobile toggle */}
            <button
              className="admin-header-btn mobile-menu-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{ marginBottom: 4 }}
            >
              <MenuOutlined />
            </button>
            <div className="admin-breadcrumb">
              <Link to={ROUTES.ADMIN.DASHBOARD}>Admin</Link>
              {currentPage.breadcrumb && (
                <>
                  <span className="breadcrumb-separator">/</span>
                  <span>{currentPage.breadcrumb}</span>
                </>
              )}
            </div>
            <h1 className="admin-page-title">{currentPage.title}</h1>
          </div>

          <div className="admin-header-right">
            <div className="admin-search-box">
              <SearchOutlined className="search-icon" />
              <input type="text" placeholder="Tìm kiếm..." />
            </div>

            <div className="admin-header-actions">
              <button className="admin-header-btn">
                <BellOutlined />
                <span className="notification-dot" />
              </button>
              <button className="admin-header-btn">
                <SettingOutlined />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content - render child routes here */}
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
