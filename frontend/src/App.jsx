import React, { Suspense, lazy, useEffect, useRef } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

// layout
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import ChatbotWidget from "./components/chatbot/ChatbotWidget";

// common
import PrivateRoute from "./components/common/PrivateRoute";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { useApp } from "./context/AppContext";

// pages - lazy load
const HomePage = lazy(() => import("./pages/HomePage"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));

const LoginSuccessPage = lazy(() => import("./pages/auth/LoginSuccessPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage.jsx'));
const VerifyRegisterOtpPage = lazy(() => import("./pages/auth/VerifyRegisterOtpPage"));
const VerifyForgotPasswordOtpPage = lazy(() => import("./pages/auth/VerifyForgotPasswordOtpPage"));
const CourtsPage = lazy(() => import("./pages/courts/CourtsPage"));
const CourtDetailPage = lazy(() => import("./pages/courts/CourtDetailPage"));
const BookingPage = lazy(() => import("./pages/booking/BookingPage.jsx"));
const MyBookingsHistoryPage = lazy(
  () => import("./pages/booking/MyBookingsHistoryPage"),
);
const ProfilePage = lazy(() => import("./pages/user/ProfilePage"));
const PaymentCheckoutPage = lazy(() => import("./pages/payment/PaymentCheckoutPage"));
const PaymentCenterPage = lazy(() => import("./pages/payment/PaymentCenterPage"));
const PaymentResultPage = lazy(() => import("./pages/payment/PaymentResultPage"));
const NotFoundPage = lazy(() => import("./pages/errors/NotFoundPage"));
const ForbiddenPage = lazy(() => import("./pages/errors/ForbiddenPage"));
const StaticInfoPage = lazy(() => import("./pages/info/StaticInfoPage"));

// admin - layout riêng với sidebar
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));
const AdminCourtList = lazy(
  () => import("./pages/admin/courts/AdminCourtList"),
);
const AdminCourtCreate = lazy(
  () => import("./pages/admin/courts/AdminCourtCreate"),
);
const AdminCourtDetail = lazy(
  () => import("./pages/admin/courts/AdminCourtDetail"),
);
const AdminCourtUpdate = lazy(
  () => import("./pages/admin/courts/AdminCourtUpdate"),
);
const AdminReviewList = lazy(
  () => import("./pages/admin/reviews/AdminReviewList"),
);
const AdminPromotionList = lazy(
  () => import("./pages/admin/promotions/AdminPromotionList"),
);
const AdminMarketingCampaignPage = lazy(
  () => import("./pages/admin/marketing-campaigns/MarketingCampaignPage"),
);
const AdminExtraServices = lazy(
  () => import("./pages/admin/extra-services/AdminExtraServices"),
);
const BackofficeAccountSettings = lazy(
  () => import("./pages/backoffice/BackofficeAccountSettings"),
);

// staff
const StaffLayout = lazy(() => import("./components/staff/StaffLayout"));
const StaffUsers = lazy(() => import("./pages/staff/StaffUsers"));
const StaffBookings = lazy(() => import("./pages/staff/StaffBookings.jsx"));
const StaffCourtList = lazy(
  () => import("./pages/staff/courts/StaffCourtList"),
);
const StaffCourtCreate = lazy(
  () => import("./pages/staff/courts/StaffCourtCreate"),
);
const StaffCourtDetail = lazy(
  () => import("./pages/staff/courts/StaffCourtDetail"),
);
const StaffCourtUpdate = lazy(
  () => import("./pages/staff/courts/StaffCourtUpdate"),
);
const StaffReviewList = lazy(
  () => import("./pages/staff/reviews/StaffReviewList"),
);
const StaffPromotionList = lazy(
  () => import("./pages/staff/promotions/StaffPromotionList"),
);
const StaffMarketingCampaignPage = lazy(
  () => import("./pages/staff/marketing-campaigns/StaffMarketingCampaignPage"),
);
const StaffExtraServices = lazy(
  () => import("./pages/staff/extra-services/StaffExtraServices"),
);

import { ROUTES } from "./utils/constants";

// loading spinner
const PageLoader = () => (
  <div className="page-loader">
    <Spin
      indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />}
      tip="Đang tải..."
    />
  </div>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const OAuthCallbackHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useApp();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;

    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');
    const username = searchParams.get('username');
    const email = searchParams.get('email');
    const userId = searchParams.get('userId');

    if (!accessToken || !username || !email || !userId) {
      return;
    }

    handledRef.current = true;

    login(
      {
        userId: Number(userId),
        username,
        email,
      },
      accessToken,
      refreshToken || null,
    );

    navigate('/', { replace: true });
  }, [login, navigate, searchParams]);

  return null;
};

// App chính
function App() {
  const location = useLocation();
  const { user } = useApp();
  const oauthParams = new URLSearchParams(location.search);
  const isOAuthRedirect = oauthParams.has('accessToken') && oauthParams.has('userId');

  const rawRoles = Array.isArray(user?.roles)
    ? user.roles
    : user?.role
      ? [user.role]
      : [];

  const normalizedRoles = rawRoles
    .map((role) => (typeof role === 'string' ? role : role?.name))
    .filter(Boolean);

  const isBackofficeRole = normalizedRoles.includes('ADMIN') || normalizedRoles.includes('STAFF');
  const isBackofficeRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/staff');
  const showChatbotWidget = !isBackofficeRole && !isBackofficeRoute;

  if (isOAuthRedirect) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <OAuthCallbackHandler />
          <PageLoader />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <ScrollToTop />
        <OAuthCallbackHandler />
        {showChatbotWidget && <ChatbotWidget />}
        <Routes>
          {/* ============ ADMIN ROUTES - Layout riêng (Sidebar) ============ */}
          <Route element={<PrivateRoute allowedRoles={["ADMIN"]} />}>
            <Route element={<AdminLayout />}>
              <Route
                path={ROUTES.ADMIN.DASHBOARD}
                element={<AdminDashboard />}
              />
              <Route path={ROUTES.ADMIN.USERS} element={<AdminUsers />} />
              <Route path={ROUTES.ADMIN.COURTS} element={<AdminCourtList />} />
              <Route
                path={ROUTES.ADMIN.COURT_CREATE}
                element={<AdminCourtCreate />}
              />
              <Route
                path={ROUTES.ADMIN.COURT_DETAIL}
                element={<AdminCourtDetail />}
              />
              <Route
                path={ROUTES.ADMIN.COURT_UPDATE}
                element={<AdminCourtUpdate />}
              />
              <Route path={ROUTES.ADMIN.BOOKINGS} element={<AdminBookings />} />
              <Route path={ROUTES.ADMIN.REVIEWS} element={<AdminReviewList />} />
              <Route path={ROUTES.ADMIN.PROMOTIONS} element={<AdminPromotionList />} />
              <Route path={ROUTES.ADMIN.MARKETING_CAMPAIGNS} element={<AdminMarketingCampaignPage />} />
              <Route path={ROUTES.ADMIN.EXTRA_SERVICES} element={<AdminExtraServices />} />
              <Route path={ROUTES.ADMIN.SETTINGS} element={<BackofficeAccountSettings />} />
            </Route>
          </Route>

          {/* ============ STAFF ROUTES - Layout riÃªng ============ */}
          <Route element={<PrivateRoute allowedRoles={["STAFF", "ADMIN"]} />}>
            <Route element={<StaffLayout />}>
              <Route
                path={ROUTES.STAFF.DASHBOARD}
                element={<Navigate to={ROUTES.STAFF.USERS} replace />}
              />
              <Route path={ROUTES.STAFF.USERS} element={<StaffUsers />} />
              <Route path={ROUTES.STAFF.COURTS} element={<StaffCourtList />} />
              <Route path={ROUTES.STAFF.BOOKINGS} element={<StaffBookings />} />
              <Route
                path={ROUTES.STAFF.COURT_CREATE}
                element={<StaffCourtCreate />}
              />
              <Route
                path={ROUTES.STAFF.COURT_DETAIL}
                element={<StaffCourtDetail />}
              />
              <Route
                path={ROUTES.STAFF.COURT_UPDATE}
                element={<StaffCourtUpdate />}
              />
              <Route path={ROUTES.STAFF.REVIEWS} element={<StaffReviewList />} />
              <Route path={ROUTES.STAFF.PROMOTIONS} element={<StaffPromotionList />} />
              <Route path={ROUTES.STAFF.MARKETING_CAMPAIGNS} element={<StaffMarketingCampaignPage />} />
              <Route path={ROUTES.STAFF.EXTRA_SERVICES} element={<StaffExtraServices />} />
              <Route path={ROUTES.STAFF.SETTINGS} element={<BackofficeAccountSettings />} />
            </Route>
          </Route>

          {/* ============ PUBLIC & USER ROUTES - Layout chung (Header + Footer) ============ */}
          <Route
            path="*"
            element={
              <div className="app">
                <Header />
                <main className="main-content">
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      {/* public routes */}
                      <Route path={ROUTES.HOME} element={<HomePage />} />
                      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                      <Route path={`${ROUTES.LOGIN_SUCCESS}/:suffix?`} element={<LoginSuccessPage />} />
                      <Route
                        path={ROUTES.REGISTER}
                        element={<RegisterPage />}
                      />
                      <Route
                        path={ROUTES.REGISTER_VERIFY_OTP}
                        element={<VerifyRegisterOtpPage />}
                      />
                      <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
                      <Route path={ROUTES.FORGOT_PASSWORD_VERIFY_OTP} element={<VerifyForgotPasswordOtpPage />} />
                      <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
                      <Route path={ROUTES.COURTS} element={<CourtsPage />} />
                      <Route
                        path={ROUTES.COURT_DETAIL}
                        element={<CourtDetailPage />}
                      />
                      <Route path={ROUTES.ABOUT} element={<StaticInfoPage />} />
                      <Route path={ROUTES.CONTACT} element={<StaticInfoPage />} />
                      <Route path={ROUTES.PRICING} element={<StaticInfoPage />} />
                      <Route path={ROUTES.GUIDE} element={<StaticInfoPage />} />
                      <Route path={ROUTES.FAQ} element={<StaticInfoPage />} />
                      <Route path={ROUTES.REFUND_POLICY} element={<StaticInfoPage />} />
                      <Route path={ROUTES.TERMS} element={<StaticInfoPage />} />
                      <Route path={ROUTES.PRIVACY} element={<StaticInfoPage />} />
                      <Route path={ROUTES.COOKIES} element={<StaticInfoPage />} />

                      {/* cần đăng nhập */}
                      <Route
                        element={<PrivateRoute />}
                      >
                        <Route
                          path={ROUTES.PROFILE}
                          element={<ProfilePage />}
                        />
                        <Route
                          path={ROUTES.MY_BOOKINGS}
                          element={<MyBookingsHistoryPage />}
                        />
                        <Route path={ROUTES.BOOKING} element={<BookingPage />} />
                        <Route
                          path="/payments/pending"
                          element={<PaymentCenterPage />}
                        />
                        <Route
                          path={ROUTES.PAYMENT}
                          element={<PaymentCheckoutPage />}
                        />
                        <Route
                          path={ROUTES.PAYMENT_RESULT}
                          element={<PaymentResultPage />}
                        />
                        <Route
                          path={ROUTES.SETTINGS}
                          element={<ProfilePage />}
                        />
                      </Route>

                      {/* errors */}
                      <Route
                        path={ROUTES.FORBIDDEN}
                        element={<ForbiddenPage />}
                      />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Suspense>
                </main>
                <Footer />
              </div>
            }
          />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
