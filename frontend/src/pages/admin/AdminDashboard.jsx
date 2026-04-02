import React from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Progress, Tag } from 'antd';
import {
  ArrowRightOutlined,
  TeamOutlined,
  CalendarOutlined,
  DollarOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { ROUTES } from '../../utils/constants';
import './AdminDashboard.css';

/**
 * AdminDashboard - Giao diện quản trị theo style đồng bộ trang chủ.
 */
const AdminDashboard = () => {
  const stats = [
    {
      title: 'Người dùng hoạt động',
      value: '1,284',
      delta: '+12% tuần này',
      icon: <TeamOutlined />,
      color: 'var(--accent-info)',
    },
    {
      title: 'Lượt đặt hôm nay',
      value: '96',
      delta: '+18 lượt so với hôm qua',
      icon: <CalendarOutlined />,
      color: 'var(--primary-color)',
    },
    {
      title: 'Doanh thu hôm nay',
      value: '18.4M',
      delta: '+9.5%',
      icon: <DollarOutlined />,
      color: 'var(--accent-success)',
    },
    {
      title: 'Tỉ lệ hoàn tất',
      value: '94%',
      delta: 'Ổn định',
      icon: <TrophyOutlined />,
      color: 'var(--accent-warning)',
    },
  ];

  const quickActions = [
    {
      title: 'Quản lý người dùng',
      desc: 'Xem danh sách tài khoản, khóa/mở khóa, cập nhật quyền.',
    },
    {
      title: 'Quản lý sân',
      desc: 'Thêm sân mới, cập nhật giá, điều chỉnh trạng thái hoạt động.',
    },
    {
      title: 'Quản lý đặt sân',
      desc: 'Theo dõi booking theo thời gian và xử lý booking bất thường.',
    },
    {
      title: 'Quản lý thanh toán',
      desc: 'Đối soát giao dịch, theo dõi thất bại, hỗ trợ hoàn tiền.',
    },
  ];

  const progressItems = [
    { label: 'Mục tiêu booking tuần', value: 76, color: '#c9f31d' },
    { label: 'Tỉ lệ thanh toán thành công', value: 89, color: '#52c41a' },
    { label: 'Độ phủ khung giờ cao điểm', value: 64, color: '#1890ff' },
  ];

  return (
    <div className="admin-page">
      <section className="admin-hero">
        <div className="admin-hero-bg" />
        <div className="container admin-hero-content">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Tag className="admin-badge" icon={<CheckCircleOutlined />}>
              Khu vực quản trị
            </Tag>
            <h1>Admin Dashboard</h1>
            <p>
              Theo dõi vận hành hệ thống đặt sân theo thời gian thực và truy cập nhanh
              đến các phân hệ quản trị quan trọng.
            </p>
            <div className="admin-hero-actions">
              <Link to={ROUTES.HOME}>
                <Button className="btn-home" size="large">Về trang chủ</Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section admin-section">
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
                  <Card className="admin-stat-card" bordered={false}>
                    <div className="admin-stat-head">
                      <span>{item.title}</span>
                      <span className="admin-stat-icon" style={{ color: item.color }}>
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

          <div className="admin-grid">
            <Card className="admin-block" title="Truy cập nhanh">
              <div className="admin-actions">
                {quickActions.map((action) => (
                  <div className="admin-action-item" key={action.title}>
                    <div>
                      <h4>{action.title}</h4>
                      <p>{action.desc}</p>
                    </div>
                    <span className="admin-coming-soon">
                      Sắp mở <ArrowRightOutlined />
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="admin-block" title="Tiến độ vận hành">
              <div className="admin-progress-list">
                {progressItems.map((item) => (
                  <div key={item.label} className="admin-progress-item">
                    <div className="admin-progress-label">
                      <span>{item.label}</span>
                      <strong>{item.value}%</strong>
                    </div>
                    <Progress
                      percent={item.value}
                      showInfo={false}
                      strokeColor={item.color}
                      trailColor="#2a2a2a"
                    />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;

