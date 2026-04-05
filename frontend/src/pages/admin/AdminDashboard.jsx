import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Progress } from 'antd';
import {
  ArrowRightOutlined,
  TeamOutlined,
  CalendarOutlined,
  DollarOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { ROUTES } from '../../utils/constants';
import courtAPI from '../../services/courtAPI';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [courtStats, setCourtStats] = useState({ total: 0, active: 0, maintenance: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await courtAPI.getStats();
        setCourtStats(res?.result || { total: 0, active: 0, maintenance: 0 });
      } catch (err) {
        console.error('Failed to fetch court stats:', err);
      }
    };
    fetchStats();
  }, []);

  const stats = [
    {
      title: 'Tổng sân',
      value: String(courtStats.total).padStart(2, '0'),
      delta: `${courtStats.total} sân đang quản lý`,
      icon: <TrophyOutlined />,
    },
    {
      title: 'Đang hoạt động',
      value: String(courtStats.active).padStart(2, '0'),
      delta: 'Sân đang phục vụ',
      icon: <CalendarOutlined />,
      accent: true,
    },
    {
      title: 'Bảo trì',
      value: String(courtStats.maintenance).padStart(2, '0'),
      delta: courtStats.maintenance > 0 ? '⚠ Cần chú ý' : 'Tất cả OK',
      icon: <DollarOutlined />,
      warning: courtStats.maintenance > 0,
    },
    {
      title: 'Thành viên',
      value: '—',
      delta: 'Sẽ cập nhật sau',
      icon: <TeamOutlined />,
    },
  ];

  const quickActions = [
    {
      title: 'Quản lý người dùng',
      desc: 'Xem danh sách, khóa/mở khóa, cập nhật quyền.',
      path: ROUTES.ADMIN.USERS,
    },
    {
      title: 'Quản lý sân',
      desc: 'Thêm sân, cập nhật giá, bảo trì, xem chi tiết.',
      path: ROUTES.ADMIN.COURTS,
    },
    {
      title: 'Quản lý đặt sân',
      desc: 'Theo dõi booking, xử lý bất thường.',
      path: ROUTES.ADMIN.BOOKINGS,
    },
    {
      title: 'Quản lý thanh toán',
      desc: 'Đối soát giao dịch, theo dõi thất bại, hoàn tiền.',
      path: ROUTES.ADMIN.PAYMENTS,
    },
  ];

  const progressItems = [
    { label: 'Tỉ lệ sân hoạt động', value: courtStats.total > 0 ? Math.round((courtStats.active / courtStats.total) * 100) : 0, color: '#c9f31d' },
    { label: 'Tỉ lệ thanh toán thành công', value: 89, color: '#52c41a' },
    { label: 'Độ phủ khung giờ cao điểm', value: 64, color: '#1890ff' },
  ];

  return (
    <div>
      {/* Page header */}
      <div className="admin-page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Theo dõi vận hành hệ thống đặt sân theo thời gian thực.</p>
        </div>
        <Link to="/admin/courts/create" className="btn-primary-admin">
          + Thêm sân mới
        </Link>
      </div>

      {/* Stats */}
      <div className="admin-stats-row">
        {stats.map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
            onClick={() => navigate(ROUTES.ADMIN.COURTS)}
            style={{ cursor: 'pointer' }}
          >
            <div className="admin-stat-box">
              <div className="stat-label">
                {item.title} <span style={{ float: 'right', fontSize: '16px' }}>{item.icon}</span>
              </div>
              <div className={`stat-value ${item.accent ? 'accent' : ''}`}>{item.value}</div>
              <span className={`stat-badge ${item.warning ? 'warning' : 'up'}`}>{item.delta}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Content grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
        {/* Quick actions */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>Truy cập nhanh</h3>
          </div>
          <div className="admin-card-body">
            <div style={{ display: 'grid', gap: '10px' }}>
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  to={action.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px',
                    background: 'var(--admin-bg)',
                    border: '1px solid var(--admin-border-light)',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--admin-accent)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--admin-border-light)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--admin-text)', marginBottom: '3px' }}>
                      {action.title}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--admin-text-muted)' }}>{action.desc}</div>
                  </div>
                  <span style={{ color: 'var(--admin-accent)', fontSize: '13px', whiteSpace: 'nowrap' }}>
                    Mở <ArrowRightOutlined />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>Tiến độ vận hành</h3>
          </div>
          <div className="admin-card-body">
            <div style={{ display: 'grid', gap: '20px' }}>
              {progressItems.map((item) => (
                <div key={item.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
                    <span style={{ color: 'var(--admin-text-muted)', fontSize: '13px' }}>{item.label}</span>
                    <strong style={{ color: 'var(--admin-text)', fontSize: '13px' }}>{item.value}%</strong>
                  </div>
                  <Progress
                    percent={item.value}
                    showInfo={false}
                    strokeColor={item.color}
                    trailColor="var(--admin-border-field)"
                    size="small"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
