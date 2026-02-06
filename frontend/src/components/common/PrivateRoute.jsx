import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';

// bảo vệ route cần đăng nhập hoặc phân quyền
const PrivateRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated } = useApp();
  const location = useLocation();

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

  // không có quyền -> về 403 hoặc home
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  // ok -> render children
  return <Outlet />;
};

export default PrivateRoute;
