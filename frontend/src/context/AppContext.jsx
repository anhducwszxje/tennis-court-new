import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';

/**
 * App Context - Global state management cho toàn bộ ứng dụng.
 * Quản lý: User authentication, theme, notifications, loading states.
 */

const AppContext = createContext(null);

// Custom hook để sử dụng context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  // ==================== STATE ====================

  // User state
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // ==================== EFFECTS ====================

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');

    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }, []);

  // ==================== AUTH METHODS ====================

  /**
   * Đăng nhập - Lưu user và token vào state và localStorage
   * @param {Object} userData - Thông tin user từ API
   * @param {string} authToken - JWT token
   */
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setIsAuthenticated(true);

    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);

    message.success(`Chào mừng ${userData.firstName || userData.username}!`);
  };

  /**
   * Đăng xuất - Xóa user và token
   */
  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);

    localStorage.removeItem('user');
    localStorage.removeItem('token');

    message.info('Đã đăng xuất thành công');
  };

  /**
   * Cập nhật thông tin user
   * @param {Object} newUserData - Thông tin user mới
   */
  const updateUser = (newUserData) => {
    const updatedUser = { ...user, ...newUserData };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  /**
   * Kiểm tra user có role cụ thể không
   * @param {string|string[]} roles - Role hoặc mảng roles cần kiểm tra
   * @returns {boolean}
   */
  const hasRole = (roles) => {
    if (!user) return false;

    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.role);
  };

  /**
   * Kiểm tra user có phải admin không
   * @returns {boolean}
   */
  const isAdmin = () => hasRole('ADMIN');

  /**
   * Kiểm tra user có phải staff không
   * @returns {boolean}
   */
  const isStaff = () => hasRole(['ADMIN', 'STAFF']);

  // ==================== UI METHODS ====================

  /**
   * Toggle sidebar collapsed state
   */
  const toggleSidebar = () => {
    setSidebarCollapsed(prev => !prev);
  };

  /**
   * Set global loading state
   * @param {boolean} state - Loading state
   */
  const setGlobalLoading = (state) => {
    setLoading(state);
  };

  // ==================== CONTEXT VALUE ====================

  const value = {
    // User state
    user,
    token,
    isAuthenticated,

    // Auth methods
    login,
    logout,
    updateUser,
    hasRole,
    isAdmin,
    isStaff,

    // UI state
    loading,
    sidebarCollapsed,

    // UI methods
    setGlobalLoading,
    toggleSidebar,
    setSidebarCollapsed,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;

