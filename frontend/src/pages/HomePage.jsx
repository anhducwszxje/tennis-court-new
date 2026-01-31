import React from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Button, Card, Rate, Tag } from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  StarFilled,
  EnvironmentOutlined
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { ROUTES } from '../utils/constants';
import './HomePage.css';

/**
 * HomePage Component - Trang chủ theo style Fuzio (Dark, Modern, Animated).
 * Sections: Hero, Features, Courts, How It Works, Testimonials, CTA
 */
const HomePage = () => {
  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  // Sample data
  const features = [
    {
      icon: <ThunderboltOutlined />,
      title: 'Đặt sân nhanh chóng',
      description: 'Chỉ với vài click, bạn đã có thể đặt sân tennis yêu thích trong tích tắc.'
    },
    {
      icon: <ClockCircleOutlined />,
      title: 'Hoạt động 24/7',
      description: 'Hệ thống hoạt động liên tục, bạn có thể đặt sân bất cứ lúc nào.'
    },
    {
      icon: <SafetyCertificateOutlined />,
      title: 'Thanh toán an toàn',
      description: 'Hỗ trợ nhiều phương thức thanh toán với bảo mật tối đa.'
    },
    {
      icon: <CheckCircleOutlined />,
      title: 'Xác nhận tức thì',
      description: 'Nhận xác nhận đặt sân ngay lập tức qua email và SMS.'
    }
  ];

  const courts = [
    {
      id: 1,
      name: 'Sân Tennis A1',
      image: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800',
      price: 150000,
      rating: 4.8,
      reviews: 124,
      location: 'Cầu Giấy, Hà Nội',
      type: 'Trong nhà'
    },
    {
      id: 2,
      name: 'Sân Tennis B2',
      image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800',
      price: 120000,
      rating: 4.6,
      reviews: 89,
      location: 'Thanh Xuân, Hà Nội',
      type: 'Ngoài trời'
    },
    {
      id: 3,
      name: 'Sân Tennis Premium',
      image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800',
      price: 200000,
      rating: 4.9,
      reviews: 256,
      location: 'Tây Hồ, Hà Nội',
      type: 'Trong nhà'
    }
  ];

  const steps = [
    { number: '01', title: 'Chọn sân', description: 'Tìm kiếm và chọn sân tennis phù hợp với bạn' },
    { number: '02', title: 'Chọn thời gian', description: 'Chọn ngày và khung giờ bạn muốn đặt' },
    { number: '03', title: 'Thanh toán', description: 'Thanh toán online an toàn và nhanh chóng' },
    { number: '04', title: 'Chơi tennis', description: 'Đến sân và tận hưởng trận đấu của bạn' }
  ];

  const testimonials = [
    {
      name: 'Nguyễn Văn A',
      avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
      role: 'Tennis Player',
      content: 'Dịch vụ tuyệt vời! Tôi đã đặt sân nhiều lần và chưa bao giờ thất vọng. Sân sạch đẹp, đặt nhanh gọn.',
      rating: 5
    },
    {
      name: 'Trần Thị B',
      avatar: 'https://randomuser.me/api/portraits/women/2.jpg',
      role: 'Fitness Enthusiast',
      content: 'Giao diện dễ sử dụng, thanh toán tiện lợi. Rất hài lòng với trải nghiệm đặt sân online.',
      rating: 5
    },
    {
      name: 'Lê Văn C',
      avatar: 'https://randomuser.me/api/portraits/men/3.jpg',
      role: 'Coach',
      content: 'Là HLV tennis, tôi thường xuyên cần đặt sân cho học viên. Website này giúp tôi tiết kiệm rất nhiều thời gian.',
      rating: 5
    }
  ];

  return (
    <div className="home-page">
      {/* ==================== HERO SECTION ==================== */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay"></div>
          <img
            src="https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=1920"
            alt="Tennis Court"
            className="hero-image"
          />
        </div>

        <div className="container hero-content">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="hero-text"
          >
            <motion.span variants={fadeInUp} className="hero-badge">
              🎾 Hệ thống đặt sân #1 Việt Nam
            </motion.span>

            <motion.h1 variants={fadeInUp} className="hero-title">
              Đặt sân tennis
              <br />
              <span className="text-gradient">Nhanh chóng & Dễ dàng</span>
            </motion.h1>

            <motion.p variants={fadeInUp} className="hero-description">
              Khám phá hàng trăm sân tennis chất lượng cao trên khắp Việt Nam.
              Đặt sân online chỉ với vài click, thanh toán an toàn, xác nhận tức thì.
            </motion.p>

            <motion.div variants={fadeInUp} className="hero-actions">
              <Link to={ROUTES.COURTS}>
                <Button type="primary" size="large" className="btn-hero-primary">
                  Đặt sân ngay
                  <ArrowRightOutlined />
                </Button>
              </Link>
              <Link to="/about">
                <Button size="large" className="btn-hero-outline">
                  Tìm hiểu thêm
                </Button>
              </Link>
            </motion.div>

            <motion.div variants={fadeInUp} className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">500+</span>
                <span className="stat-label">Sân tennis</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Khách hàng</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">50K+</span>
                <span className="stat-label">Lượt đặt sân</span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="scroll-indicator">
          <div className="mouse">
            <div className="wheel"></div>
          </div>
          <span>Cuộn xuống</span>
        </div>
      </section>

      {/* ==================== FEATURES SECTION ==================== */}
      <section className="features-section section">
        <div className="container">
          <motion.div
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="section-subtitle">Tại sao chọn chúng tôi</span>
            <h2>Trải nghiệm đặt sân <span className="text-primary">tuyệt vời</span></h2>
            <p>Chúng tôi mang đến giải pháp đặt sân tennis hiện đại và tiện lợi nhất</p>
          </motion.div>

          <Row gutter={[32, 32]}>
            {features.map((feature, index) => (
              <Col xs={24} sm={12} lg={6} key={index}>
                <motion.div
                  className="feature-card"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <div className="feature-icon">{feature.icon}</div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                </motion.div>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* ==================== COURTS SECTION ==================== */}
      <section className="courts-section section">
        <div className="container">
          <motion.div
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="section-subtitle">Sân nổi bật</span>
            <h2>Sân tennis <span className="text-primary">được yêu thích</span></h2>
            <p>Khám phá những sân tennis chất lượng cao được đánh giá tốt nhất</p>
          </motion.div>

          <Row gutter={[32, 32]}>
            {courts.map((court, index) => (
              <Col xs={24} sm={12} lg={8} key={court.id}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link to={`/courts/${court.id}`}>
                    <Card className="court-card" hoverable>
                      <div className="court-image">
                        <img src={court.image} alt={court.name} />
                        <Tag className="court-type-tag">{court.type}</Tag>
                      </div>
                      <div className="court-content">
                        <div className="court-rating">
                          <StarFilled className="star-icon" />
                          <span className="rating-value">{court.rating}</span>
                          <span className="rating-count">({court.reviews} đánh giá)</span>
                        </div>
                        <h3 className="court-name">{court.name}</h3>
                        <p className="court-location">
                          <EnvironmentOutlined /> {court.location}
                        </p>
                        <div className="court-footer">
                          <div className="court-price">
                            {court.price.toLocaleString()}đ
                            <span>/giờ</span>
                          </div>
                          <Button type="primary" size="small">
                            Đặt ngay
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              </Col>
            ))}
          </Row>

          <div className="text-center mt-4">
            <Link to={ROUTES.COURTS}>
              <Button size="large" className="btn-view-all">
                Xem tất cả sân
                <ArrowRightOutlined />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS SECTION ==================== */}
      <section className="how-it-works-section section">
        <div className="container">
          <motion.div
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="section-subtitle">Hướng dẫn</span>
            <h2>Đặt sân <span className="text-primary">như thế nào?</span></h2>
            <p>Chỉ 4 bước đơn giản để có trận tennis hoàn hảo</p>
          </motion.div>

          <div className="steps-container">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                className="step-item"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <div className="step-number">{step.number}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>
                {index < steps.length - 1 && <div className="step-connector"></div>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS SECTION ==================== */}
      <section className="testimonials-section section">
        <div className="container">
          <motion.div
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="section-subtitle">Đánh giá</span>
            <h2>Khách hàng <span className="text-primary">nói gì?</span></h2>
            <p>Hàng nghìn khách hàng đã tin tưởng và sử dụng dịch vụ của chúng tôi</p>
          </motion.div>

          <Row gutter={[32, 32]}>
            {testimonials.map((testimonial, index) => (
              <Col xs={24} md={8} key={index}>
                <motion.div
                  className="testimonial-card"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <div className="testimonial-content">
                    <Rate disabled defaultValue={testimonial.rating} className="testimonial-rating" />
                    <p className="testimonial-text">"{testimonial.content}"</p>
                  </div>
                  <div className="testimonial-author">
                    <img src={testimonial.avatar} alt={testimonial.name} className="author-avatar" />
                    <div className="author-info">
                      <h4 className="author-name">{testimonial.name}</h4>
                      <span className="author-role">{testimonial.role}</span>
                    </div>
                  </div>
                </motion.div>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* ==================== CTA SECTION ==================== */}
      <section className="cta-section">
        <div className="container">
          <motion.div
            className="cta-content"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="cta-title">
              Sẵn sàng cho trận đấu tiếp theo?
            </h2>
            <p className="cta-description">
              Đăng ký ngay hôm nay và nhận ưu đãi 20% cho lần đặt sân đầu tiên
            </p>
            <div className="cta-actions">
              <Link to={ROUTES.REGISTER}>
                <Button type="primary" size="large" className="btn-cta-primary">
                  Đăng ký miễn phí
                  <ArrowRightOutlined />
                </Button>
              </Link>
              <Link to={ROUTES.COURTS}>
                <Button size="large" className="btn-cta-outline">
                  Khám phá sân
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
