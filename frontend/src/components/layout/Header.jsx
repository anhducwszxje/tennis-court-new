import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Button, Dropdown, Badge, Avatar, Drawer } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  BellOutlined,
  MenuOutlined,
  CloseOutlined,
  HomeOutlined,
  ScheduleOutlined,
  CustomerServiceOutlined,
  LoginOutlined,
  UserAddOutlined,
  DashboardOutlined,
  HistoryOutlined
} from '@ant-design/icons';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';
import './Header.css';

/**
 * Header Component - Navigation bar theo style Fuzio (Dark, Modern).
 * Responsive: Desktop menu + Mobile drawer.
 */
const Header = () => {
  const { user, isAuthenticated, logout, isAdmin } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Navigation items
  const navItems = [
    { key: 'home', label: 'Trang chủ', path: ROUTES.HOME, icon: <HomeOutlined /> },
    { key: 'courts', label: 'Sân Tennis', path: ROUTES.COURTS, icon: <ScheduleOutlined /> },
    { key: 'booking history', label: 'Lịch sử đặt sân', path: ROUTES.MY_BOOKINGS, icon: <ScheduleOutlined /> },
    { key: 'about', label: 'Giới thiệu', path: ROUTES.ABOUT, icon: <CustomerServiceOutlined /> },
    { key: 'contact', label: 'Liên hệ', path: ROUTES.CONTACT, icon: <CustomerServiceOutlined /> },
  ];

  // User dropdown menu items
  const userMenuItems = [
    {
      key: 'profile',
      label: 'Tài khoản của tôi',
      icon: <UserOutlined />,
      onClick: () => navigate(ROUTES.PROFILE),
    },
    {
      key: 'bookings',
      label: 'Lịch sử đặt sân',
      icon: <HistoryOutlined />,
      onClick: () => navigate(ROUTES.MY_BOOKINGS),
    },
    ...(isAdmin() ? [{
      key: 'admin',
      label: 'Quản trị',
      icon: <DashboardOutlined />,
      onClick: () => navigate(ROUTES.ADMIN.DASHBOARD),
    }] : []),
    {
      type: 'divider',
    },
    {
      key: 'settings',
      label: 'Cài đặt',
      icon: <SettingOutlined />,
      onClick: () => navigate(ROUTES.SETTINGS),
    },
    {
      key: 'logout',
      label: 'Đăng xuất',
      icon: <LogoutOutlined />,
      danger: true,
      onClick: () => {
        logout();
        navigate(ROUTES.HOME);
      },
    },
  ];

  // Check if current path is active
  const isActive = (path) => {
    if (path === ROUTES.HOME) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className={`header ${scrolled ? 'header-scrolled' : ''}`}>
      <div className="header-container">
        {/* Logo */}
        <Link to={ROUTES.HOME} className="header-logo">
          <span className="logo-icon">🎾</span>
          <span className="logo-text">
            Tennis<span className="logo-highlight">Court</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="header-nav desktop-nav">
          {navItems.map((item) => (
            <Link
              key={item.key}
              to={item.path}
              className={`nav-link ${isActive(item.path) ? 'nav-link-active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="header-actions desktop-actions">
          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <Badge count={3} size="small">
                <Button
                  type="text"
                  icon={<BellOutlined />}
                  className="action-btn"
                />
              </Badge>

              {/* User Menu */}
              <Dropdown
                menu={{ items: userMenuItems }}
                placement="bottomRight"
                trigger={['click']}
              >
                <div className="user-menu-trigger">
                  <Avatar
                    size="small"
                    icon={<UserOutlined />}
                    className="user-avatar"
                  />
                  <span className="user-name">
                    {user?.firstName || user?.username}
                  </span>
                </div>
              </Dropdown>
            </>
          ) : (
            <>
              <Link to={ROUTES.LOGIN}>
                <Button type="text" className="btn-login">
                  Đăng nhập
                </Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button type="primary" className="btn-register">
                  Đăng ký
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <Button
          type="text"
          className="mobile-menu-btn"
          icon={mobileMenuOpen ? <CloseOutlined /> : <MenuOutlined />}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        {/* Mobile Drawer */}
        <Drawer
          title={
            <div className="mobile-drawer-header">
              <span className="logo-icon">🎾</span>
              <span>TennisCourt</span>
            </div>
          }
          placement="right"
          onClose={() => setMobileMenuOpen(false)}
          open={mobileMenuOpen}
          className="mobile-drawer"
          width={280}
        >
          <nav className="mobile-nav">
            {navItems.map((item) => (
              <Link
                key={item.key}
                to={item.path}
                className={`mobile-nav-link ${isActive(item.path) ? 'mobile-nav-link-active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="mobile-divider" />

          {isAuthenticated ? (
            <div className="mobile-user-section">
              <div className="mobile-user-info">
                <Avatar size="large" icon={<UserOutlined />} />
                <div>
                  <div className="mobile-user-name">
                    {user?.firstName} {user?.lastName}
                  </div>
                  <div className="mobile-user-email">{user?.email}</div>
                </div>
              </div>

              <div className="mobile-user-links">
                <Link to={ROUTES.PROFILE} className="mobile-nav-link">
                  <UserOutlined />
                  <span>Tài khoản</span>
                </Link>
                <Link to={ROUTES.MY_BOOKINGS} className="mobile-nav-link">
                  <HistoryOutlined />
                  <span>Lịch sử đặt sân</span>
                </Link>
                {isAdmin() && (
                  <Link to={ROUTES.ADMIN.DASHBOARD} className="mobile-nav-link">
                    <DashboardOutlined />
                    <span>Quản trị</span>
                  </Link>
                )}
              </div>

              <Button
                block
                danger
                icon={<LogoutOutlined />}
                onClick={() => {
                  logout();
                  navigate(ROUTES.HOME);
                }}
                className="mobile-logout-btn"
              >
                Đăng xuất
              </Button>
            </div>
          ) : (
            <div className="mobile-auth-buttons">
              <Link to={ROUTES.LOGIN}>
                <Button block icon={<LoginOutlined />} className="mobile-login-btn">
                  Đăng nhập
                </Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button block type="primary" icon={<UserAddOutlined />}>
                  Đăng ký ngay
                </Button>
              </Link>
            </div>
          )}
        </Drawer>
      </div>
    </header>
  );
};

export default Header;
