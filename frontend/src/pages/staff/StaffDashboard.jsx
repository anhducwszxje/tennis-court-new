import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Tag } from 'antd';
import {
  ArrowRightOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  ScheduleOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { ROUTES } from '../../utils/constants';
import CreateUserModal from '../../components/common/CreateUserModal';
import './StaffDashboard.css';

/**
 * StaffDashboard - Giao diện quản lý dành cho nhân viên (STAFF).
 * Hiển thị thông tin booking hôm nay, trạng thái sân, và các tác vụ nhanh.
 */
const StaffDashboard = () => {
  const [showCreateUser, setShowCreateUser] = useState(false);

  const stats = [
    {
      title: 'Booking hôm nay',
      value: '24',
      delta: '+5 so với hôm qua',
      icon: <CalendarOutlined />,
      color: '#1890ff',
    },
    {
      title: 'Sân đang hoạt động',
      value: '8/10',
      delta: '2 sân bảo trì',
      icon: <EnvironmentOutlined />,
      color: '#52c41a',
    },
    {
      title: 'Chờ xác nhận',
      value: '6',
      delta: 'Cần xử lý',
      icon: <ClockCircleOutlined />,
      color: '#faad14',
    },
    {
      title: 'Hoàn tất hôm nay',
      value: '18',
      delta: '75% tỉ lệ hoàn tất',
      icon: <CheckCircleOutlined />,
      color: '#52c41a',
    },
  ];

  const quickActions = [
    {
      title: 'Tạo tài khoản khách',
      desc: 'Đăng ký tài khoản cho khách hàng mới.',
      icon: <UserAddOutlined />,
      onClick: () => setShowCreateUser(true),
      active: true,
    },
    {
      title: 'Quản lý người dùng',
      desc: 'Xem danh sách và cập nhật thông tin khách hàng.',
      icon: <EnvironmentOutlined />,
      onClick: () => window.location.href = '/staff/users',
      active: true,
    },
    {
      title: 'Quản lý đặt sân',
      desc: 'Xem, xác nhận hoặc hủy các lượt đặt sân trong ngày.',
    },
    {
      title: 'Quản lý sân',
      desc: 'Kiểm tra trạng thái, cập nhật tình trạng sân.',
    },
  ];

  const todaySchedule = [
    { time: '06:00 - 07:30', court: 'Sân A1', status: 'Đã hoàn tất', color: 'success' },
    { time: '08:00 - 09:30', court: 'Sân B2', status: 'Đang diễn ra', color: 'processing' },
    { time: '10:00 - 11:30', court: 'Sân A3', status: 'Chờ xác nhận', color: 'warning' },
    { time: '14:00 - 15:30', court: 'Sân C1', status: 'Đã xác nhận', color: 'blue' },
    { time: '16:00 - 17:30', court: 'Sân A2', status: 'Chờ xác nhận', color: 'warning' },
  ];

  return (
    <div className="staff-page">
      <section className="staff-hero">
        <div className="staff-hero-bg" />
        <div className="container staff-hero-content">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Tag className="staff-badge" icon={<ScheduleOutlined />}>
              Khu vực nhân viên
            </Tag>
            <h1>Staff Dashboard</h1>
            <p>
              Quản lý đặt sân, theo dõi trạng thái sân và xử lý các yêu cầu
              booking trong ngày.
            </p>
            <div className="staff-hero-actions">
              <Link to={ROUTES.HOME}>
                <Button className="btn-home" size="large">Về trang chủ</Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section staff-section">
        <div className="container">
          <Row gutter={[20, 20]}>
            {stats.map((item, index) => (
              <Col xs={24} sm={12} lg={6} key={item.title}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                >
                  <Card className="staff-stat-card" bordered={false}>
                    <div className="staff-stat-head">
                      <span>{item.title}</span>
                      <span className="staff-stat-icon" style={{ color: item.color }}>
                        {item.icon}
                      </span>
                    </div>
                    <h3>{item.value}</h3>
                    <p>{item.delta}</p>
                  </Card>
                </motion.div>
              </Col>
            ))}
          </Row>

          <div className="staff-grid">
            <Card className="staff-block" title="Tác vụ nhanh">
              <div className="staff-actions">
                {quickActions.map((action) => (
                  <div 
                    className="staff-action-item" 
                    key={action.title}
                    style={{ cursor: action.active ? 'pointer' : 'default' }}
                    onClick={action.onClick ? action.onClick : undefined}
                  >
                    <div>
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {action.icon} {action.title}
                      </h4>
                      <p>{action.desc}</p>
                    </div>
                    <span className={action.active ? "staff-coming-soon ready" : "staff-coming-soon"}>
                      {action.active ? <span>Tạo ngay <ArrowRightOutlined /></span> : <span>Sắp mở <ArrowRightOutlined /></span>}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="staff-block" title="Lịch booking hôm nay">
              <div className="staff-schedule-list">
                {todaySchedule.map((item, idx) => (
                  <div className="staff-schedule-item" key={idx}>
                    <span className="schedule-time">{item.time}</span>
                    <span className="schedule-court">{item.court}</span>
                    <Tag color={item.color} className="schedule-status">
                      {item.status}
                    </Tag>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Modal Tạo Người Dùng cho Staff (Chỉ tạo khách) */}
      <CreateUserModal
        visible={showCreateUser}
        onClose={() => setShowCreateUser(false)}
        onSuccess={() => {}}
        currentRole="STAFF"
      />
    </div>
  );
};

export default StaffDashboard;
