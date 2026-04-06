import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  TeamOutlined,
  CalendarOutlined,
  DollarOutlined,
  TrophyOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from "@ant-design/icons";
import { motion } from "framer-motion";
import { ROUTES } from "../../utils/constants";
import "./AdminDashboard.css";

/**
 * AdminDashboard - Trang tổng quan quản trị (Redesigned Argon-style).
 * Bao gồm: Stat cards, Charts (Canvas), Recent bookings & users tables.
 */
const AdminDashboard = () => {
  const revenueChartRef = useRef(null);
  const bookingChartRef = useRef(null);

  // ==================== STATS DATA ====================
  const stats = [
    {
      key: "users",
      label: "Người dùng",
      value: "1,284",
      trend: "+12.5%",
      trendUp: true,
      trendText: "so với tháng trước",
      icon: <TeamOutlined />,
      className: "stat-users",
    },
    {
      key: "bookings",
      label: "Booking hôm nay",
      value: "96",
      trend: "+18",
      trendUp: true,
      trendText: "lượt so với hôm qua",
      icon: <CalendarOutlined />,
      className: "stat-bookings",
    },
    {
      key: "revenue",
      label: "Doanh thu",
      value: "18.4M",
      trend: "+9.5%",
      trendUp: true,
      trendText: "so với tuần trước",
      icon: <DollarOutlined />,
      className: "stat-revenue",
    },
    {
      key: "rate",
      label: "Tỉ lệ hoàn tất",
      value: "94%",
      trend: "-1.2%",
      trendUp: false,
      trendText: "so với tháng trước",
      icon: <TrophyOutlined />,
      className: "stat-rate",
    },
  ];

  // ==================== RECENT BOOKINGS DATA ====================
  const recentBookings = [
    {
      id: "BK-1024",
      user: "Nguyễn Văn A",
      court: "Sân A1",
      time: "14:00 - 15:30",
      status: "confirmed",
    },
    {
      id: "BK-1023",
      user: "Trần Thị B",
      court: "Sân B2",
      time: "16:00 - 17:30",
      status: "pending",
    },
    {
      id: "BK-1022",
      user: "Lê Hoàng C",
      court: "Sân C1",
      time: "08:00 - 09:30",
      status: "completed",
    },
    {
      id: "BK-1021",
      user: "Phạm Duy D",
      court: "Sân A3",
      time: "10:00 - 11:30",
      status: "cancelled",
    },
    {
      id: "BK-1020",
      user: "Hoàng Thị E",
      court: "Sân B1",
      time: "18:00 - 19:30",
      status: "confirmed",
    },
  ];

  // ==================== RECENT USERS DATA ====================
  const recentUsers = [
    {
      name: "Nguyễn Minh Tuấn",
      email: "tuan@email.com",
      role: "USER",
      joined: "01/04",
    },
    {
      name: "Trần Lan Anh",
      email: "anh@email.com",
      role: "USER",
      joined: "31/03",
    },
    {
      name: "Lê Quốc Bảo",
      email: "bao@email.com",
      role: "STAFF",
      joined: "30/03",
    },
    {
      name: "Phạm Ngọc Hà",
      email: "ha@email.com",
      role: "USER",
      joined: "28/03",
    },
    {
      name: "Võ Đức Anh",
      email: "ducanh@email.com",
      role: "USER",
      joined: "27/03",
    },
  ];

  const statusLabels = {
    confirmed: "Đã xác nhận",
    pending: "Chờ xác nhận",
    completed: "Hoàn tất",
    cancelled: "Đã hủy",
  };

  // ==================== REVENUE CHART (Canvas Line) ====================
  useEffect(() => {
    const canvas = revenueChartRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 260 * dpr;
    canvas.style.width = rect.width + "px";
    canvas.style.height = "260px";
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = 260;
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };

    const months = [
      "T1",
      "T2",
      "T3",
      "T4",
      "T5",
      "T6",
      "T7",
      "T8",
      "T9",
      "T10",
      "T11",
      "T12",
    ];
    const data = [12, 15, 18, 14, 22, 28, 32, 38, 35, 42, 48, 52];
    const maxVal = Math.max(...data) * 1.15;

    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Grid lines
    const gridLines = 5;
    ctx.strokeStyle = "#1e1e1e";
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      // Y-axis labels
      const val = Math.round(maxVal - (maxVal / gridLines) * i);
      ctx.fillStyle = "#555";
      ctx.font = "11px Poppins, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(val + "M", padding.left - 8, y + 4);
    }

    // X-axis labels
    const stepX = chartW / (months.length - 1);
    ctx.textAlign = "center";
    months.forEach((m, i) => {
      const x = padding.left + stepX * i;
      ctx.fillStyle = "#555";
      ctx.font = "11px Poppins, sans-serif";
      ctx.fillText(m, x, height - 10);
    });

    // Data points
    const points = data.map((d, i) => ({
      x: padding.left + stepX * i,
      y: padding.top + chartH - (d / maxVal) * chartH,
    }));

    // Gradient fill
    const gradient = ctx.createLinearGradient(
      0,
      padding.top,
      0,
      padding.top + chartH,
    );
    gradient.addColorStop(0, "rgba(201, 243, 29, 0.15)");
    gradient.addColorStop(1, "rgba(201, 243, 29, 0)");

    // Draw fill area
    ctx.beginPath();
    ctx.moveTo(points[0].x, padding.top + chartH);
    // Smooth curve
    for (let i = 0; i < points.length - 1; i++) {
      const cpx = (points[i].x + points[i + 1].x) / 2;
      ctx.quadraticCurveTo(
        points[i].x,
        points[i].y,
        cpx,
        (points[i].y + points[i + 1].y) / 2,
      );
    }
    ctx.quadraticCurveTo(
      points[points.length - 1].x,
      points[points.length - 1].y,
      points[points.length - 1].x,
      points[points.length - 1].y,
    );
    ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw line
    ctx.beginPath();
    for (let i = 0; i < points.length - 1; i++) {
      if (i === 0) ctx.moveTo(points[i].x, points[i].y);
      const cpx = (points[i].x + points[i + 1].x) / 2;
      ctx.quadraticCurveTo(
        points[i].x,
        points[i].y,
        cpx,
        (points[i].y + points[i + 1].y) / 2,
      );
    }
    ctx.quadraticCurveTo(
      points[points.length - 1].x,
      points[points.length - 1].y,
      points[points.length - 1].x,
      points[points.length - 1].y,
    );
    ctx.strokeStyle = "#c9f31d";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Draw dots
    points.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#c9f31d";
      ctx.fill();
      ctx.strokeStyle = "#0a0a0a";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }, []);

  // ==================== BOOKING CHART (Canvas Bar) ====================
  useEffect(() => {
    const canvas = bookingChartRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 260 * dpr;
    canvas.style.width = rect.width + "px";
    canvas.style.height = "260px";
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = 260;
    const padding = { top: 20, right: 16, bottom: 40, left: 40 };

    const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const data = [24, 32, 18, 28, 35, 42, 38];
    const maxVal = Math.max(...data) * 1.2;

    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Grid lines
    const gridLines = 4;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartH / gridLines) * i;
      ctx.strokeStyle = "#1e1e1e";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      const val = Math.round(maxVal - (maxVal / gridLines) * i);
      ctx.fillStyle = "#555";
      ctx.font = "11px Poppins, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(val, padding.left - 8, y + 4);
    }

    // Bars
    const barWidth = (chartW / labels.length) * 0.5;
    const gap = chartW / labels.length;

    data.forEach((d, i) => {
      const barH = (d / maxVal) * chartH;
      const x = padding.left + gap * i + (gap - barWidth) / 2;
      const y = padding.top + chartH - barH;

      // Bar gradient
      const barGrad = ctx.createLinearGradient(x, y, x, padding.top + chartH);
      barGrad.addColorStop(0, "#1890ff");
      barGrad.addColorStop(1, "rgba(24, 144, 255, 0.3)");

      // Draw rounded bar
      const radius = 4;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + barWidth - radius, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
      ctx.lineTo(x + barWidth, padding.top + chartH);
      ctx.lineTo(x, padding.top + chartH);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fillStyle = barGrad;
      ctx.fill();

      // X-axis labels
      ctx.fillStyle = "#555";
      ctx.font = "11px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labels[i], x + barWidth / 2, height - 10);
    });
  }, []);

  // ==================== RENDER ====================
  return (
    <div className="admin-dashboard">
      {/* ===== Stat Cards ===== */}
      <div className="admin-stats-row">
        {stats.map((stat, index) => (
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
              <div className="stat-card-footer">
                <span className={`stat-trend ${stat.trendUp ? "up" : "down"}`}>
                  {stat.trendUp ? <ArrowUpOutlined /> : <ArrowDownOutlined />}{" "}
                  {stat.trend}
                </span>
                <span>{stat.trendText}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ===== Charts ===== */}
      <div className="admin-charts-row">
        {/* Revenue Line Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="admin-chart-card">
            <div className="chart-card-header">
              <div className="chart-card-title">
                <span className="chart-overline">Tổng quan</span>
                <h3>Doanh thu theo tháng</h3>
              </div>
              <div className="chart-card-actions">
                <button className="chart-action-btn active">Tháng</button>
                <button className="chart-action-btn">Tuần</button>
              </div>
            </div>
            <div className="chart-card-body">
              <canvas ref={revenueChartRef} />
            </div>
          </div>
        </motion.div>

        {/* Booking Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="admin-chart-card">
            <div className="chart-card-header">
              <div className="chart-card-title">
                <span className="chart-overline">Hiệu suất</span>
                <h3>Booking theo tuần</h3>
              </div>
            </div>
            <div className="chart-card-body">
              <canvas ref={bookingChartRef} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* ===== Tables ===== */}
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
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b.id}>
                      <td style={{ fontWeight: 600, color: "#fff" }}>{b.id}</td>
                      <td>{b.user}</td>
                      <td>{b.court}</td>
                      <td>{b.time}</td>
                      <td>
                        <span className={`status-tag ${b.status}`}>
                          <span className="status-dot" />
                          {statusLabels[b.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* Recent Users */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <div className="admin-table-card">
            <div className="table-card-header">
              <h3>Người dùng mới</h3>
              <Link to={ROUTES.ADMIN.USERS} className="table-see-all">
                Xem tất cả
              </Link>
            </div>
            <div className="table-card-body">
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>Người dùng</th>
                    <th>Role</th>
                    <th>Ngày tham gia</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((u, i) => (
                    <tr key={i}>
                      <td>
                        <div className="user-cell">
                          <div className="user-cell-avatar">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <div className="user-cell-name">{u.name}</div>
                            <div className="user-cell-email">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-tag ${u.role === "ADMIN" ? "completed" : u.role === "STAFF" ? "pending" : "confirmed"}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td>{u.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
