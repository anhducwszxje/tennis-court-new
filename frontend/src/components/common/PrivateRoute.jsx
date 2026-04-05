import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';

// bảo vệ route cần đăng nhập hoặc phân quyền
const PrivateRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated } = useApp();
  const location = useLocation();

  console.log("AUTH:", isAuthenticated);
  console.log("USER:", user);
  console.log("ROLE:", user?.role);
  console.log("ALLOWED:", allowedRoles);  
  console.log("USER FULL:", JSON.stringify(user, null, 2));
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
