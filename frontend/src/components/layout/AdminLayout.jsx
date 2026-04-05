import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  HomeOutlined,
  TeamOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  StarOutlined,
  DollarOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SearchOutlined,
  BellOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
  GlobalOutlined,
  BulbOutlined,
  BulbFilled,
} from '@ant-design/icons';
import { Badge, Avatar, Tooltip } from 'antd';
import { ROUTES } from '../../utils/constants';
import './AdminLayout.css';

const sidebarItems = [
  { key: 'home', label: 'Home', icon: <HomeOutlined />, path: ROUTES.ADMIN.DASHBOARD },
  { key: 'user', label: 'User', icon: <TeamOutlined />, path: ROUTES.ADMIN.USERS },
  { key: 'court', label: 'Court', icon: <AppstoreOutlined />, path: ROUTES.ADMIN.COURTS },
  { key: 'booking', label: 'Booking', icon: <CalendarOutlined />, path: ROUTES.ADMIN.BOOKINGS },
  { key: 'review', label: 'Review', icon: <StarOutlined />, path: ROUTES.ADMIN.REVIEWS },
  { key: 'payment', label: 'Payment', icon: <DollarOutlined />, path: ROUTES.ADMIN.PAYMENTS },
];

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('admin-theme') || 'dark');
  const settingsRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-admin-theme', theme);
    localStorage.setItem('admin-theme', theme);
  }, [theme]);

  // Close settings on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const isActive = (path) => {
    if (path === ROUTES.ADMIN.DASHBOARD) {
      return location.pathname === '/admin' || location.pathname === '/admin/';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const buildBreadcrumb = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    const crumbs = [];
    let currentPath = '';
    parts.forEach((part, index) => {
      currentPath += `/${part}`;
      const isLast = index === parts.length - 1;
      crumbs.push({
        label: part.charAt(0).toUpperCase() + part.slice(1),
        path: currentPath,
        isLast,
      });
    });
    return crumbs;
  };

  const breadcrumbs = buildBreadcrumb();

  return (
    <div className={`admin-layout ${collapsed ? 'sidebar-collapsed' : ''} theme-${theme}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-logo">
          <Link to={ROUTES.ADMIN.DASHBOARD}>
            <span className="logo-icon">🎾</span>
            {!collapsed && (
              <div className="logo-text">
                <span className="logo-title">TENNIS COURT</span>
                <span className="logo-subtitle">ADMINISTRATION</span>
              </div>
            )}
          </Link>
        </div>

        <nav className="sidebar-nav">
          {sidebarItems.map((item) => (
            <Link
              key={item.key}
              to={item.path}
              className={`sidebar-item ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {!collapsed && <span className="sidebar-label">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <Avatar size={36} icon={<UserOutlined />} className="sidebar-avatar" />
            {!collapsed && (
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{user?.username || 'Admin'}</span>
                <span className="sidebar-user-role">{user?.role || 'ADMIN'}</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="admin-main">
        {/* Top bar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              className="sidebar-toggle"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>
            <div className="topbar-search">
              <SearchOutlined className="search-icon" />
              <input type="text" placeholder="Search assets..." />
            </div>
          </div>

          <div className="topbar-breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.path}>
                {index > 0 && <span className="crumb-sep">/</span>}
                {crumb.isLast ? (
                  <span className="crumb-current">{crumb.label}</span>
                ) : (
                  <Link to={crumb.path} className="crumb-link">
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="topbar-right">
            <Tooltip title="Thông báo">
              <Badge count={3} size="small">
                <BellOutlined className="topbar-icon" />
              </Badge>
            </Tooltip>

            {/* Settings dropdown */}
            <div className="settings-dropdown-wrap" ref={settingsRef}>
              <Tooltip title="Cài đặt">
                <SettingOutlined
                  className="topbar-icon"
                  onClick={() => setSettingsOpen(!settingsOpen)}
                />
              </Tooltip>
              {settingsOpen && (
                <div className="settings-dropdown">
                  <div className="settings-dropdown-header">Cài đặt</div>
                  <div className="settings-dropdown-item" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                    {theme === 'dark' ? <BulbOutlined /> : <BulbFilled />}
                    <span>Chế độ {theme === 'dark' ? 'Sáng' : 'Tối'}</span>
                    <span className="settings-mode-badge">{theme === 'dark' ? 'Light' : 'Dark'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Go to homepage */}
            <Tooltip title="Về trang chủ">
              <GlobalOutlined className="topbar-icon" onClick={() => navigate('/')} />
            </Tooltip>

            <Tooltip title="Đăng xuất">
              <LogoutOutlined className="topbar-icon" onClick={handleLogout} />
            </Tooltip>
            <Avatar size={32} icon={<UserOutlined />} className="topbar-avatar" />
          </div>
        </header>

        {/* Page content */}
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
