import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';

// bảo vệ route cần đăng nhập hoặc phân quyền
const PrivateRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated, hasRole, authInitialized } = useApp();
  const location = useLocation();

  // Chờ context restore phiên đăng nhập từ localStorage để tránh redirect nhầm.
  if (!authInitialized) {
    return null;
  }

  // chưa login -> về trang login
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // không có quyền -> về home
  if (allowedRoles && allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    return <Navigate to={ROUTES.FORBIDDEN} state={{ from: location.pathname }} replace />;
  }
  // không có quyền -> về 403 hoặc home
  const userRole = user.role || user.roles?.[0]?.name || user.roles?.[0] || null;

  if (
    allowedRoles &&
    !allowedRoles.includes(userRole)
  ) {
    return <Navigate to={ROUTES.HOME} replace />; //xem lại phân quyền
  } 

  // ok -> render children
  return <Outlet />;
};

export default PrivateRoute;
