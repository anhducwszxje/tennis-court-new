import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';

/**
 * App Context - Global state management cho toàn bộ ứng dụng.
 * Quản lý: User authentication, theme, notifications, loading states.
 */

const AppContext = createContext(null);

const decodeJwtPayload = (token) => {
  if (!token) return null;

  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;

    const base64 = payloadPart
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const decoded = atob(padded);

    return JSON.parse(decoded);
  } catch (error) {
    return null;
  }
};

const extractRolesFromScope = (scope) => {
  if (!scope || typeof scope !== 'string') return [];

  return scope
    .split(' ')
    .filter((item) => item.startsWith('ROLE_'))
    .map((item) => item.replace('ROLE_', ''));
};

const normalizeUserWithToken = (userData, authToken) => {
  const claims = decodeJwtPayload(authToken);
  const rolesFromToken = extractRolesFromScope(claims?.scope);
  const normalizedUserId = userData?.userId ?? userData?.userID ?? claims?.userId ?? null;

  const rolesFromUser = Array.isArray(userData?.roles)
    ? userData.roles
    : userData?.role
      ? [userData.role]
      : [];

  const roles = [...new Set([...rolesFromUser, ...rolesFromToken])];

  return {
    ...userData,
    userId: normalizedUserId,
    userID: normalizedUserId,
    role: roles[0] || userData?.role || null,
    roles,
  };
};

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
  const [refreshToken, setRefreshToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authInitialized, setAuthInitialized] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // ==================== EFFECTS ====================

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    const savedRefreshToken = localStorage.getItem('refreshToken');

    if (savedUser && savedToken) {
      try {
        const parsedUser = JSON.parse(savedUser);
        const normalizedUser = normalizeUserWithToken(parsedUser, savedToken);

        setUser(normalizedUser);
        setUser(normalizeUserWithToken(parsedUser, savedToken));
        setToken(savedToken);
        setRefreshToken(savedRefreshToken);
        setIsAuthenticated(true);

        localStorage.setItem('user', JSON.stringify(normalizedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
      }
    }

    setAuthInitialized(true);
  }, []);

  // ==================== AUTH METHODS ====================

  /**
   * Đăng nhập - Lưu user và token vào state và localStorage
   * @param {Object} userData - Thông tin user từ API
   * @param {string} authToken - JWT token
   * @param {string|null} authRefreshToken - Refresh token tùy chọn
   */
  const login = (userData, authToken) => {
  const login = (userData, authToken, authRefreshToken = null) => {
    const normalizedUser = normalizeUserWithToken(userData, authToken);

    setUser(normalizedUser);
    setToken(authToken);
    setRefreshToken(authRefreshToken);
    setIsAuthenticated(true);

    localStorage.setItem('user', JSON.stringify(normalizedUser));
    localStorage.setItem('token', authToken);
    if (authRefreshToken) {
      localStorage.setItem('refreshToken', authRefreshToken);
    } else {
      localStorage.removeItem('refreshToken');
    }

    message.success(`Chào mừng ${normalizedUser.firstName || normalizedUser.username}!`);

    return normalizedUser;
  };

  /**
   * Đăng xuất - Xóa user và token
   */
  const logout = () => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);
    setIsAuthenticated(false);

    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');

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
    const userRoles = Array.isArray(user.roles)
      ? user.roles
      : user.role
        ? [user.role]
        : [];

    return roleArray.some((role) => userRoles.includes(role));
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
    refreshToken,
    isAuthenticated,
    authInitialized,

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

