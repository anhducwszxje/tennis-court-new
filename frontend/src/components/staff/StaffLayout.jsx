import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  TeamOutlined,
  EnvironmentOutlined,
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
<<<<<<< TOAN-06
  ToolOutlined,
=======
>>>>>>> main
} from '@ant-design/icons';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';
import './StaffLayout.css';

const StaffLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('admin-theme');
    return saved ? saved === 'dark' : true;
  });
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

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
      key: 'users',
      label: 'Quản lý người dùng',
      icon: <TeamOutlined />,
      path: ROUTES.STAFF.USERS,
    },
    {
      key: 'courts',
      label: 'Quản lý sân',
      icon: <EnvironmentOutlined />,
      path: ROUTES.STAFF.COURTS,
    },
    {
      key: 'bookings',
      label: 'Quản lý đặt sân',
      icon: <EnvironmentOutlined />,
      path: ROUTES.STAFF.BOOKINGS,
    },
    {
      key: 'reviews',
      label: 'Quản lý đánh giá',
      icon: <StarOutlined />,
      path: ROUTES.STAFF.REVIEWS,
    },
    {
      key: 'promotions',
      label: 'Quản lý khuyến mãi',
      icon: <TagOutlined />,
      path: ROUTES.STAFF.PROMOTIONS,
    },
    {
<<<<<<< TOAN-06
      key: 'extra-services',
      label: 'Quản lý dịch vụ',
      icon: <ToolOutlined />,
      path: ROUTES.STAFF.EXTRA_SERVICES,
    },
    {
=======
>>>>>>> main
      key: 'marketing-campaigns',
      label: 'Chiến dịch Marketing',
      icon: <RocketOutlined />,
      path: ROUTES.STAFF.MARKETING_CAMPAIGNS,
    },
  ];

  const getCurrentPage = () => {
    const path = location.pathname;
    if (path.startsWith('/staff/courts')) {
      return { title: 'Quản lý sân', breadcrumb: 'Sân Tennis' };
    }
    if (path.startsWith('/staff/users')) {
      return { title: 'Quản lý người dùng', breadcrumb: 'Người dùng' };
    }
<<<<<<< TOAN-06
    if (path === ROUTES.STAFF.REVIEWS) return { title: 'Quản lý đánh giá', breadcrumb: 'Đánh giá' };
    if (path === ROUTES.STAFF.PROMOTIONS) return { title: 'Quản lý khuyến mãi', breadcrumb: 'Khuyến mãi' };
    if (path === ROUTES.STAFF.EXTRA_SERVICES) return { title: 'Quản lý dịch vụ thêm', breadcrumb: 'Dịch vụ thêm' };
    if (path === ROUTES.STAFF.MARKETING_CAMPAIGNS) return { title: 'Chiến dịch Marketing', breadcrumb: 'Marketing' };
=======
    if (path === ROUTES.STAFF.REVIEWS) {
      return { title: 'Quản lý đánh giá', breadcrumb: 'Đánh giá' };
    }
    if (path === ROUTES.STAFF.PROMOTIONS) {
      return { title: 'Quản lý khuyến mãi', breadcrumb: 'Khuyến mãi' };
    }
    if (path === ROUTES.STAFF.MARKETING_CAMPAIGNS) {
      return { title: 'Chiến dịch Marketing', breadcrumb: 'AI Marketing' };
    }
>>>>>>> main
    if (path === ROUTES.STAFF.SETTINGS) {
      return { title: 'Cài đặt tài khoản', breadcrumb: 'Tài khoản' };
    }
    return { title: 'Staff', breadcrumb: '' };
  };

  const currentPage = getCurrentPage();
  const isActive = (path) => {
    if (path === ROUTES.STAFF.DASHBOARD) {
      return location.pathname === ROUTES.STAFF.DASHBOARD || location.pathname === ROUTES.STAFF.DASHBOARD + '/';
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
    return 'S';
  };

  return (
    <div
      className={`admin-layout ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-open' : ''}`}
    >
      <aside className="admin-sidebar">
        <div className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <RightOutlined /> : <LeftOutlined />}
        </div>

        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎾</div>
          <div className="sidebar-logo-text">
            Tennis<span>Staff</span>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-title">Nhân viên</div>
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

        <div className="sidebar-section">
          <div className="sidebar-section-title">Khác</div>
          <nav className="sidebar-menu">
            <Link
              to={ROUTES.STAFF.SETTINGS}
              className="sidebar-menu-item"
              onClick={() => setMobileOpen(false)}
            >
              <span className="sidebar-menu-icon">
                <UserOutlined />
              </span>
              <span className="sidebar-menu-label">Cài đặt tài khoản</span>
            </Link>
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

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{getInitial()}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">
                {user?.firstName || user?.username || 'Staff'}
              </div>
              <div className="sidebar-user-role">Nhân viên</div>
            </div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout}>
            <span className="sidebar-menu-icon">
              <LogoutOutlined />
            </span>
            <span className="sidebar-menu-label">Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div
        className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <div className="admin-layout-content">
        <header className="admin-header-bar">
          <div className="admin-header-left">
            <button
              className="admin-header-btn mobile-menu-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <MenuOutlined />
            </button>
            <div className="admin-breadcrumb">
              <Link to={ROUTES.STAFF.USERS}>Staff</Link>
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
              </button>
              <button
                className="admin-header-btn"
                title={isDarkMode ? 'Bật chế độ sáng' : 'Bật chế độ tối'}
                onClick={() => setIsDarkMode(!isDarkMode)}
              >
                {isDarkMode ? <BulbOutlined /> : <BulbFilled />}
              </button>
            </div>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StaffLayout;
