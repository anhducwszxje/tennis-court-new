import React, { useState, useEffect } from 'react';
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
  UserOutlined,
  MenuOutlined,
  BulbOutlined,
  BulbFilled,
  StarOutlined,
  TagOutlined,
  RocketOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';
import './AdminLayout.css';

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('admin-theme');
    return saved ? saved === 'dark' : true;
  });
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // Apply theme class to body
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.remove('theme-light');
    } else {
      document.body.classList.add('theme-light');
    }
    localStorage.setItem('admin-theme', isDarkMode ? 'dark' : 'light');

    return () => {
      document.body.classList.remove('theme-light');
    };
  }, [isDarkMode]);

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
    {
      key: 'reviews',
      label: 'Quản lý đánh giá',
      icon: <StarOutlined />,
      path: ROUTES.ADMIN.REVIEWS,
    },
    {
      key: 'promotions',
      label: 'Quản lý khuyến mãi',
      icon: <TagOutlined />,
      path: ROUTES.ADMIN.PROMOTIONS,
    },
    {
      key: 'extra-services',
      label: 'Quản lý dịch vụ',
      icon: <ToolOutlined />,
      path: ROUTES.ADMIN.EXTRA_SERVICES,
    },
    {
      key: 'marketing-campaigns',
      label: 'Chiến dịch Marketing',
      icon: <RocketOutlined />,
      path: ROUTES.ADMIN.MARKETING_CAMPAIGNS,
    },
  ];

  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === ROUTES.ADMIN.DASHBOARD) return { title: 'Dashboard', breadcrumb: 'Tổng quan' };
    if (path === ROUTES.ADMIN.USERS) return { title: 'Quản lý người dùng', breadcrumb: 'Người dùng' };
    if (path.startsWith('/admin/courts')) return { title: 'Quản lý sân', breadcrumb: 'Sân Tennis' };
    if (path === ROUTES.ADMIN.BOOKINGS) return { title: 'Quản lý đặt sân', breadcrumb: 'Đặt sân' };
    if (path === ROUTES.ADMIN.REVIEWS) return { title: 'Quản lý đánh giá', breadcrumb: 'Đánh giá' };
    if (path === ROUTES.ADMIN.PROMOTIONS) return { title: 'Quản lý khuyến mãi', breadcrumb: 'Khuyến mãi' };
    if (path === ROUTES.ADMIN.EXTRA_SERVICES) return { title: 'Quản lý dịch vụ thêm', breadcrumb: 'Dịch vụ thêm' };
    if (path === ROUTES.ADMIN.MARKETING_CAMPAIGNS) return { title: 'Chiến dịch Marketing', breadcrumb: 'AI Marketing' };
    if (path === ROUTES.ADMIN.SETTINGS) return { title: 'Cài đặt tài khoản', breadcrumb: 'Tài khoản' };
    return { title: 'Admin', breadcrumb: '' };
  };

  const currentPage = getCurrentPage();

  const isActive = (path) => {
    if (path === ROUTES.ADMIN.DASHBOARD) {
      return location.pathname === ROUTES.ADMIN.DASHBOARD || location.pathname === ROUTES.ADMIN.DASHBOARD + '/';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  const getInitial = () => {
    if (user?.firstName) return user.firstName.charAt(0).toUpperCase();
    if (user?.username) return user.username.charAt(0).toUpperCase();
    return 'A';
  };

  return (
    <div className={`admin-layout ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-open' : ''}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar">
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
              to={ROUTES.ADMIN.SETTINGS}
              className="sidebar-menu-item"
              onClick={() => setMobileOpen(false)}
            >
              <span className="sidebar-menu-icon"><UserOutlined /></span>
              <span className="sidebar-menu-label">Cài đặt tài khoản</span>
            </Link>
            {/* Theme Toggle */}
            <div
              className="sidebar-menu-item"
              onClick={() => setIsDarkMode(!isDarkMode)}
              style={{ cursor: 'pointer' }}
            >
              <span className="sidebar-menu-icon">
                {isDarkMode ? <BulbOutlined /> : <BulbFilled />}
              </span>
              <span className="sidebar-menu-label">
                {isDarkMode ? 'Chế độ sáng' : 'Chế độ tối'}
              </span>
            </div>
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
              <button className="admin-header-btn" title="Thông báo">
                <BellOutlined />
                <span className="notification-dot" />
              </button>
              <button
                className="admin-header-btn"
                title={isDarkMode ? 'Bật chế độ sáng' : 'Bật chế độ tối'}
                onClick={() => setIsDarkMode(!isDarkMode)}
              >
                {isDarkMode ? <BulbOutlined /> : <BulbFilled />}
              </button>
              <button
                className="admin-header-btn admin-header-logout"
                title="Đăng xuất"
                onClick={handleLogout}
              >
                <LogoutOutlined />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
