import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

// layout
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// common
import PrivateRoute from './components/common/PrivateRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import ChatbotWidget from './components/chatbot/ChatbotWidget';

// pages - lazy load cho nhanh
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const LoginSuccessPage = lazy(() => import('./pages/auth/LoginSuccessPage.jsx'));
const CourtsPage = lazy(() => import('./pages/courts/CourtsPage'));
const CourtDetailPage = lazy(() => import('./pages/courts/CourtDetailPage'));
const BookingPage = lazy(() => import('./pages/booking/BookingPage.jsx'));
const MyBookingsHistoryPage = lazy(() => import('./pages/booking/MyBookingsHistoryPage'));
const ProfilePage = lazy(() => import('./pages/user/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/errors/NotFoundPage'));

// admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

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

// App chính: Header + Content + Footer
function App() {
  return (
    <ErrorBoundary>
      <div className="app">
        <Header />

        <main className="main-content">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* public routes */}
              <Route path={ROUTES.HOME} element={<HomePage />} />
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
              <Route path={ROUTES.LOGIN_SUCCESS} element={<LoginSuccessPage />} />
              <Route path={ROUTES.COURTS} element={<CourtsPage />} />
              <Route path={ROUTES.COURT_DETAIL} element={<CourtDetailPage />} />
              <Route path={ROUTES.BOOKING} element={<BookingPage />} />
              <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsHistoryPage />} />

              {/* cần đăng nhập */}
              <Route element={<PrivateRoute allowedRoles={['CUSTOMER', 'ADMIN', 'STAFF']} />}>

                <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
              </Route>

              {/* admin only */}
              <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
                <Route path={ROUTES.ADMIN.DASHBOARD} element={<AdminDashboard />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>

        <ChatbotWidget />
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;
