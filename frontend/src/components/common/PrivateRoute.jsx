import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';

/**
 * PrivateRoute Component - Bảo vệ các route cần đăng nhập hoặc phân quyền.
 *
 *
 * @param {string[]} allowedRoles - Danh sách roles được phép truy cập
 */
const PrivateRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated } = useApp();
  const location = useLocation();

  // Chưa đăng nhập -> Redirect về Login
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // Đã đăng nhập nhưng không có quyền -> Redirect về 403
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  // Đủ điều kiện -> Render children
  return <Outlet />;
};

export default PrivateRoute;

