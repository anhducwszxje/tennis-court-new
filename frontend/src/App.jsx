import React, { Suspense, lazy } from "react";
import { Routes, Route, Outlet } from "react-router-dom";
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

// layout
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
// import AdminLayout from "./components/layout/AdminLayout";

// common
import PrivateRoute from "./components/common/PrivateRoute";
import ErrorBoundary from "./components/common/ErrorBoundary";

// pages - lazy load
const HomePage = lazy(() => import("./pages/HomePage"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const CourtsPage = lazy(() => import("./pages/courts/CourtsPage"));
const CourtDetailPage = lazy(() => import("./pages/courts/CourtDetailPage"));
const BookingPage = lazy(() => import("./pages/booking/BookingPage.jsx"));
const MyBookingsHistoryPage = lazy(
  () => import("./pages/booking/MyBookingsHistoryPage"),
);
const ProfilePage = lazy(() => import("./pages/user/ProfilePage"));
const NotFoundPage = lazy(() => import("./pages/errors/NotFoundPage"));
const ForbiddenPage = lazy(() => import("./pages/errors/ForbiddenPage"));

// admin - layout riêng với sidebar
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminCourts = lazy(() => import("./pages/admin/AdminCourts"));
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

// staff
const StaffDashboard = lazy(() => import("./pages/staff/StaffDashboard"));
const StaffUsers = lazy(() => import("./pages/staff/StaffUsers"));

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

// App chính
function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ============ ADMIN ROUTES - Layout riêng (Sidebar) ============ */}
          <Route element={<PrivateRoute allowedRoles={["ADMIN"]} />}>
            <Route element={<AdminLayout />}>
              <Route
                path={ROUTES.ADMIN.DASHBOARD}
                element={<AdminDashboard />}
              />
              <Route path={ROUTES.ADMIN.USERS} element={<AdminUsers />} />
              <Route path={ROUTES.ADMIN.COURTS} element={<AdminCourts />} />
              <Route path={ROUTES.ADMIN.BOOKINGS} element={<AdminBookings />} />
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
                      <Route
                        path={ROUTES.REGISTER}
                        element={<RegisterPage />}
                      />
                      <Route path={ROUTES.COURTS} element={<CourtsPage />} />
                      <Route
                        path={ROUTES.COURT_DETAIL}
                        element={<CourtDetailPage />}
                      />
                      <Route path={ROUTES.BOOKING} element={<BookingPage />} />
                      <Route
                        path={ROUTES.MY_BOOKINGS}
                        element={<MyBookingsHistoryPage />}
                      />

                      {/* cần đăng nhập */}
                      <Route
                        element={
                          <PrivateRoute
                            allowedRoles={["USER", "ADMIN", "STAFF"]}
                          />
                        }
                      >
                        <Route
                          path={ROUTES.PROFILE}
                          element={<ProfilePage />}
                        />
                      </Route>

                      {/* staff only */}
                      <Route
                        element={
                          <PrivateRoute allowedRoles={["STAFF", "ADMIN"]} />
                        }
                      >
                        <Route
                          path={ROUTES.STAFF.DASHBOARD}
                          element={<StaffDashboard />}
                        />
                        <Route path="/staff/users" element={<StaffUsers />} />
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
