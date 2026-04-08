import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TeamOutlined,
  CalendarOutlined,
  DollarOutlined,
  TrophyOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  StarFilled,
  CrownOutlined,
} from "@ant-design/icons";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Spin } from "antd";
import dashboardAPI from "../../services/dashboardAPI";
import { ROUTES, BOOKING_STATUS_LABELS } from "../../utils/constants";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [topCourt, setTopCourt] = useState("—");
  const [chartPeriod, setChartPeriod] = useState("DAY");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    fetchChart(chartPeriod);
  }, [chartPeriod]);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes, reviewsRes, topRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentBookings(),
        dashboardAPI.getRecentReviews(),
        dashboardAPI.getTopCourt(),
      ]);
      setStats(statsRes?.result || null);
      setRecentBookings(bookingsRes?.result || []);
      setRecentReviews(reviewsRes?.result || []);
      setTopCourt(topRes?.result || "—");
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchChart = async (period) => {
    try {
      const res = await dashboardAPI.getRevenueChart(null, null, period);
      const raw = res?.result || {};
      const formatted = Object.entries(raw).map(([key, value]) => ({
        name: key,
        revenue: value,
      }));
      setChartData(formatted);
    } catch (err) {
      console.error("Chart fetch error:", err);
    }
  };

  const formatCurrency = (value) => {
    if (value == null) return "0đ";
    if (value >= 1000000) return (value / 1000000).toFixed(1) + "M";
    if (value >= 1000) return (value / 1000).toFixed(0) + "K";
    return value.toLocaleString("vi-VN") + "đ";
  };

  const formatFullCurrency = (value) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value || 0);

  const statCards = [
    {
      key: "users",
      label: "Tổng người dùng",
      value: stats?.totalUsers ?? "—",
      icon: <TeamOutlined />,
      className: "stat-users",
    },
    {
      key: "bookings",
      label: "Booking hôm nay",
      value: stats?.totalBookingToday ?? "—",
      icon: <CalendarOutlined />,
      className: "stat-bookings",
    },
    {
      key: "revenue",
      label: "Tổng doanh thu",
      value: stats ? formatCurrency(stats.totalRevenue) : "—",
      icon: <DollarOutlined />,
      className: "stat-revenue",
    },
    {
      key: "rate",
      label: "Tỉ lệ hoàn tất",
      value: stats ? stats.completionRate + "%" : "—",
      icon: <TrophyOutlined />,
      className: "stat-rate",
    },
  ];

  const statusLabels = {
    CONFIRMED: "Đã xác nhận",
    PENDING: "Chờ xác nhận",
    COMPLETED: "Hoàn tất",
    CANCELLED: "Đã hủy",
  };

  const statusClassMap = {
    CONFIRMED: "confirmed",
    PENDING: "pending",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <StarFilled
        key={i}
        style={{
          color: i < rating ? "#faad14" : "#333",
          fontSize: 12,
          marginRight: 1,
        }}
      />
    ));
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="chart-tooltip">
          <p className="chart-tooltip-label">{label}</p>
          <p className="chart-tooltip-value">{formatFullCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="admin-dashboard" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
        <Spin size="large" tip="Đang tải dữ liệu..." />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* ===== Stat Cards ===== */}
      <div className="admin-stats-row">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
          >
            <div className={`admin-stat-card ${stat.className}`}>
              <div className="stat-card-header">
                <div className="stat-card-info">
                  <div className="stat-card-label">{stat.label}</div>
                  <div className="stat-card-value">{stat.value}</div>
                </div>
                <div className="stat-card-icon">{stat.icon}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ===== Charts Row ===== */}
      <div className="admin-charts-row">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="admin-chart-card">
            <div className="chart-card-header">
              <div className="chart-card-title">
                <span className="chart-overline">Tổng quan</span>
                <h3>Biểu đồ doanh thu</h3>
              </div>
              <div className="chart-card-actions">
                <button
                  className={`chart-action-btn ${chartPeriod === "DAY" ? "active" : ""}`}
                  onClick={() => setChartPeriod("DAY")}
                >Ngày</button>
                <button
                  className={`chart-action-btn ${chartPeriod === "WEEK" ? "active" : ""}`}
                  onClick={() => setChartPeriod("WEEK")}
                >Tuần</button>
                <button
                  className={`chart-action-btn ${chartPeriod === "MONTH" ? "active" : ""}`}
                  onClick={() => setChartPeriod("MONTH")}
                >Tháng</button>
              </div>
            </div>
            <div className="chart-card-body">
              {chartData.length === 0 ? (
                <div className="chart-empty">Chưa có dữ liệu doanh thu</div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#c9f31d" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#c9f31d" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
                    <XAxis dataKey="name" tick={{ fill: "#666", fontSize: 11 }} axisLine={{ stroke: "#1e1e1e" }} />
                    <YAxis tick={{ fill: "#666", fontSize: 11 }} axisLine={{ stroke: "#1e1e1e" }} tickFormatter={(v) => formatCurrency(v)} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="revenue" stroke="#c9f31d" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" dot={{ fill: "#c9f31d", strokeWidth: 2, r: 4, stroke: "#0a0a0a" }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </motion.div>

        {/* Top Court - Best Seller */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="admin-chart-card best-seller-card">
            <div className="chart-card-header">
              <div className="chart-card-title">
                <span className="chart-overline">Sân hot</span>
                <h3>Best Seller</h3>
              </div>
              <div className="best-seller-crown">
                <CrownOutlined />
              </div>
            </div>
            <div className="best-seller-body">
              <div className="best-seller-icon">🏆</div>
              <div className="best-seller-name">{topCourt}</div>
              <div className="best-seller-desc">Sân được đặt nhiều nhất trong tháng</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ===== Tables Row ===== */}
      <div className="admin-tables-row">
        {/* Recent Bookings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <div className="admin-table-card">
            <div className="table-card-header">
              <h3>Booking gần đây</h3>
              <Link to={ROUTES.ADMIN.BOOKINGS} className="table-see-all">
                Xem tất cả
              </Link>
            </div>
            <div className="table-card-body">
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>Mã</th>
                    <th>Khách hàng</th>
                    <th>Sân</th>
                    <th>Giờ</th>
                    <th>Giá</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: 30, color: "#666" }}>
                        Chưa có booking nào
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((b) => (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 600, color: "#fff" }}>#{b.id}</td>
                        <td>{b.userName}</td>
                        <td>{b.courtName}</td>
                        <td>
                          {b.startTime && new Date(b.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          {" - "}
                          {b.endTime && new Date(b.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td>{formatFullCurrency(b.totalPrice)}</td>
                        <td>
                          <span className={`status-tag ${statusClassMap[b.status] || "pending"}`}>
                            <span className="status-dot" />
                            {statusLabels[b.status] || b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* Recent Reviews */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <div className="admin-table-card">
            <div className="table-card-header">
              <h3>Đánh giá gần đây</h3>
              <Link to={ROUTES.ADMIN.REVIEWS} className="table-see-all">
                Xem tất cả
              </Link>
            </div>
            <div className="table-card-body">
              {recentReviews.length === 0 ? (
                <div style={{ textAlign: "center", padding: 30, color: "#666" }}>
                  Chưa có đánh giá nào
                </div>
              ) : (
                <div className="review-list">
                  {recentReviews.map((r) => (
                    <div key={r.id} className="review-item">
                      <div className="review-item-header">
                        <div className="review-user-avatar">
                          {(r.userName || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="review-item-info">
                          <div className="review-item-name">{r.userName || "Ẩn danh"}</div>
                          <div className="review-item-court">{r.courtName}</div>
                        </div>
                        <div className="review-item-stars">{renderStars(r.rating)}</div>
                      </div>
                      {r.comment && (
                        <p className="review-item-comment">"{r.comment}"</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
