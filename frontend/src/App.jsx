import React, { Suspense, lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

// layout
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import AdminLayout from './components/layout/AdminLayout';

// common
import PrivateRoute from './components/common/PrivateRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

// pages - lazy load
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const CourtsPage = lazy(() => import('./pages/courts/CourtsPage'));
const CourtDetailPage = lazy(() => import('./pages/courts/CourtDetailPage'));
const BookingPage = lazy(() => import('./pages/booking/BookingPage.jsx'));
const MyBookingsHistoryPage = lazy(() => import('./pages/booking/MyBookingsHistoryPage'));
const ProfilePage = lazy(() => import('./pages/user/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/errors/NotFoundPage'));
const ForbiddenPage = lazy(() => import('./pages/errors/ForbiddenPage'));

// admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminCourtList = lazy(() => import('./pages/admin/courts/AdminCourtList'));
const AdminCourtCreate = lazy(() => import('./pages/admin/courts/AdminCourtCreate'));
const AdminCourtDetail = lazy(() => import('./pages/admin/courts/AdminCourtDetail'));
const AdminCourtUpdate = lazy(() => import('./pages/admin/courts/AdminCourtUpdate'));

import { ROUTES } from './utils/constants';

// loading spinner
const PageLoader = () => (
  <div className="page-loader">
    <Spin
      indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />}
      tip="Đang tải..."
    />
  </div>
);

// Public layout: Header + content + Footer
const PublicLayout = () => (
  <div className="app">
    <Header />
    <main className="main-content">
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ========== ADMIN ROUTES (AdminLayout riêng, không Header/Footer) ========== */}
          <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="courts" element={<AdminCourtList />} />
              <Route path="courts/create" element={<AdminCourtCreate />} />
              <Route path="courts/details/:courtId" element={<AdminCourtDetail />} />
              <Route path="courts/update/:courtId" element={<AdminCourtUpdate />} />
            </Route>
          </Route>

          {/* ========== PUBLIC ROUTES (Header + Footer) ========== */}
          <Route element={<PublicLayout />}>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            <Route path={ROUTES.COURTS} element={<CourtsPage />} />
            <Route path={ROUTES.COURT_DETAIL} element={<CourtDetailPage />} />
            <Route path={ROUTES.BOOKING} element={<BookingPage />} />
            <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsHistoryPage />} />

            {/* cần đăng nhập */}
            <Route element={<PrivateRoute allowedRoles={['USER', 'CUSTOMER', 'ADMIN', 'STAFF']} />}>
              <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
            </Route>

            {/* errors & 404 */}
            <Route path={ROUTES.FORBIDDEN} element={<ForbiddenPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
