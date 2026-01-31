import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

// Layout Components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Common Components
import PrivateRoute from './components/common/PrivateRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

// Pages - Lazy loaded for better performance
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const CourtsPage = lazy(() => import('./pages/courts/CourtsPage'));
const CourtDetailPage = lazy(() => import('./pages/courts/CourtDetailPage'));
const BookingPage = lazy(() => import('./pages/booking/BookingPage'));
const MyBookingsPage = lazy(() => import('./pages/booking/MyBookingsPage'));
const ProfilePage = lazy(() => import('./pages/user/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/errors/NotFoundPage'));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

// Constants
import { ROUTES } from './utils/constants';

// Loading Spinner Component
const PageLoader = () => (
  <div className="page-loader">
    <Spin
      indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />}
      tip="Đang tải..."
    />
  </div>
);

/**
 * Main Application Component
 * Cấu trúc: Header + Main Content + Footer
 *
 * @author Person 4 - Infrastructure Lead
 * @version 1.0
 */
function App() {
  return (
    <ErrorBoundary>
      <div className="app">
        {/* Header - Fixed Navigation */}
        <Header />

        {/* Main Content */}
        <main className="main-content">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* ==================== PUBLIC ROUTES ==================== */}
              <Route path={ROUTES.HOME} element={<HomePage />} />
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
              <Route path={ROUTES.COURTS} element={<CourtsPage />} />
              <Route path={ROUTES.COURT_DETAIL} element={<CourtDetailPage />} />

              {/* ==================== PROTECTED ROUTES (All authenticated users) ==================== */}
              <Route element={<PrivateRoute allowedRoles={['CUSTOMER', 'ADMIN', 'STAFF']} />}>
                <Route path={ROUTES.BOOKING} element={<BookingPage />} />
                <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsPage />} />
                <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
              </Route>

              {/* ==================== ADMIN ROUTES ==================== */}
              <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
                <Route path={ROUTES.ADMIN.DASHBOARD} element={<AdminDashboard />} />
                {/* Thêm các route admin khác ở đây */}
              </Route>

              {/* ==================== ERROR ROUTES ==================== */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;

