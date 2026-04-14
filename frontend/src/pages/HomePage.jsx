import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Button, Card, Rate, Tag, Carousel } from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  StarFilled,
  EnvironmentOutlined,
  MailOutlined,
  PhoneOutlined,
  MessageOutlined
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { ROUTES } from '../utils/constants';
import courtAPI from '../services/courtAPI';
import reviewAPI from '../services/reviewAPI';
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

  const [courts, setCourts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    fetchCourts();
    fetchReviews();
  }, []);

  const fetchCourts = async () => {
    try {
      const response = await courtAPI.getAll({}, { meta: { suppressGlobalError: true } });
      const list = response?.result || response || [];
      const arr = Array.isArray(list) ? list : (list.content || []);
      const sliced = arr.slice(0, 4);

      // Fetch rating cho từng sân
      const courtsWithRatings = await Promise.all(sliced.map(async (court) => {
        try {
          const [resAvg, resCount] = await Promise.all([
            reviewAPI.getAverageRatingByCourtId(court.id),
            reviewAPI.countReviewsByCourtId(court.id)
          ]);
          return {
            ...court,
            rating: resAvg?.result > 0 ? Number(resAvg.result).toFixed(1) : 0,
            reviewCount: resCount?.result || 0
          };
        } catch (err) {
          return { ...court, rating: 0, reviewCount: 0 };
        }
      }));
      setCourts(courtsWithRatings);
    } catch (error) {
      console.error('Failed to fetch courts: ', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewAPI.getAll({ meta: { suppressGlobalError: true } });
      const list = response?.result || [];
      // Lấy tối đa 10 review có rating >= 4 làm testimonial
      const good = list.filter(r => r.rating >= 4).slice(0, 10);
      setTestimonials(good.length > 0 ? good : list.slice(0, 10));
    } catch (error) {
      console.error('Failed to fetch reviews: ', error);
    }
  };

  const getImageUrl = (image) => {
    if (!image) return 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800';
    const url = typeof image === 'string' ? image : image.url;
    if (!url) return 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800';
    if (url.startsWith('http')) return url;
    return url.startsWith('/') ? url : `/${url}`;
  };


  const steps = [
    { number: '01', title: 'Chọn sân', description: 'Tìm kiếm và chọn sân tennis phù hợp với bạn' },
    { number: '02', title: 'Chọn thời gian', description: 'Chọn ngày và khung giờ bạn muốn đặt' },
    { number: '03', title: 'Thanh toán', description: 'Thanh toán online an toàn và nhanh chóng' },
    { number: '04', title: 'Chơi tennis', description: 'Đến sân và tận hưởng trận đấu của bạn' }
  ];

  const aboutHighlights = [
    'Vận hành chuyên nghiệp với quy trình đặt sân và xác nhận rõ ràng',
    'Hệ thống được thiết kế theo hướng mở rộng, ổn định và dễ bảo trì',
    'Sản phẩm được xây dựng theo định hướng học thuật gắn liền thực tiễn'
  ];

  const contactMethods = [
    {
      icon: <PhoneOutlined />,
      title: 'Hotline hỗ trợ',
      value: '1900 8989',
      note: 'Hỗ trợ nhanh trong giờ hành chính'
    },
    {
      icon: <MailOutlined />,
      title: 'Email chăm sóc khách hàng',
      value: 'ltwsantennis@gmail.com',
      note: 'Phản hồi trong vòng 30 phút'
    },
    {
      icon: <MessageOutlined />,
      title: 'Địa chỉ hỗ trợ',
      value: 'Hà Đông, Hà Nội',
      note: 'Nhóm phát triển và vận hành tại khu vực Hà Đông'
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
              <Link to={ROUTES.ABOUT}>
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
              <Col xs={24} sm={12} lg={6} key={court.id}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  style={{ height: '100%' }}
                >
                  <Link to={`/courts/${court.id}`} style={{ display: 'block', height: '100%' }}>
                    <Card className="court-card" hoverable>
                      <div className="court-image">
                        <img src={getImageUrl(court.images && court.images[0])} alt={court.name} />
                        {court.surfaceType && <Tag className="court-type-tag">{court.surfaceType}</Tag>}
                      </div>
                      <div className="court-content">
                        <div className="court-rating">
                          <StarFilled className="star-icon" />
                          <span className="rating-value">{court.rating || 0}</span>
                          <span className="rating-count">({court.reviewCount || 0} đánh giá)</span>
                        </div>
                        <h3 className="court-name">{court.name}</h3>
                        <p className="court-location">
                          <EnvironmentOutlined /> {court.address}
                        </p>
                        <div className="court-footer">
                          <div className="court-price">
                            {court.pricePerHour ? court.pricePerHour.toLocaleString() : 0}đ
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

          {testimonials.length > 0 ? (
            <Carousel autoplay infinite slidesToShow={3} dots={true} arrows={true} draggable={true} responsive={[
              { breakpoint: 1024, settings: { slidesToShow: 3 } },
              { breakpoint: 768, settings: { slidesToShow: 2 } },
              { breakpoint: 576, settings: { slidesToShow: 1 } },
            ]}>
              {testimonials.map((review, index) => (
                <div key={review.id || index} style={{ padding: '0 16px', height: '100%' }}>
                  <Link to={ROUTES.COURTS + '/' + review.courtId} draggable="false" style={{ display: 'block', height: '100%' }}>
                    <motion.div
                      className="testimonial-card"
                      style={{ margin: '16px 0' }}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <div className="testimonial-content">
                        <Rate disabled allowHalf defaultValue={review.rating} className="testimonial-rating" />
                        <p className="testimonial-text">"{review.comment}"</p>
                      </div>
                      <div className="testimonial-author">
                        <img src={review.avatarUrl || `https://randomuser.me/api/portraits/men/${(review.id || index) % 10 + 1}.jpg`} alt={review.username || review.userName} className="author-avatar" draggable="false" />
                        <div className="author-info">
                          <h4 className="author-name">{review.username || review.userName || 'Khách hàng'}</h4>
                          <span className="author-role">{review.courtName || 'Tennis Player'}</span>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                </div>
              ))}
            </Carousel>
          ) : (
            <div style={{ textAlign: 'center', color: '#888', padding: 40 }}>Chưa có đánh giá nào</div>
          )}
        </div>
      </section>

      {/* ==================== ABOUT SECTION ==================== */}
      <section className="about-section section">
        <div className="container">
          <Row gutter={[32, 32]} align="middle">
            <Col xs={24} lg={12}>
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="about-content"
              >
                <span className="section-subtitle">Giới thiệu</span>
                <h2 className="about-title">
                  Nền tảng đặt sân <span className="text-primary">chuyên nghiệp</span>
                </h2>
                <p className="about-description">
                  TennisCourt là hệ thống đặt sân trực tuyến được phát triển theo định hướng chuyên nghiệp,
                  tập trung vào trải nghiệm người dùng, tính minh bạch dữ liệu và khả năng vận hành ổn định.
                  Nền tảng cho phép người chơi dễ dàng tra cứu sân, chọn khung giờ phù hợp, theo dõi lịch sử
                  đặt sân và nhận thông báo tức thời trong suốt quá trình sử dụng.
                </p>
                <p className="about-description">
                  Đồng thời, đây cũng là bài tập lớn môn Lập trình Web của Nhóm 5. Toàn bộ giao diện,
                  luồng nghiệp vụ và cấu trúc hệ thống được nhóm đầu tư nghiêm túc với tinh thần học thuật
                  và tính ứng dụng thực tế cao, nhằm tạo ra một sản phẩm chỉn chu, rõ ràng và sẵn sàng mở rộng.
                </p>

                <div className="about-highlights">
                  {aboutHighlights.map((item) => (
                    <div key={item} className="about-highlight-item">
                      <CheckCircleOutlined />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="about-actions">
                  <Link to={ROUTES.ABOUT}>
                    <Button type="primary" size="large" className="btn-about-primary">
                      Xem thêm về chúng tôi
                      <ArrowRightOutlined />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </Col>

            <Col xs={24} lg={12}>
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="about-media-grid"
              >
                <img
                  src="https://images.unsplash.com/photo-1542144582-1ba00456b5e3?auto=format&fit=crop&w=1000&q=80"
                  alt="Sân tennis chuyên nghiệp"
                  className="about-image-large"
                  onError={(event) => {
                    event.currentTarget.src = 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1200&q=80';
                  }}
                />
              </motion.div>
            </Col>
          </Row>
        </div>
      </section>

      {/* ==================== CONTACT SECTION ==================== */}
      <section className="contact-section section">
        <div className="container">
          <motion.div
            className="section-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="section-subtitle">Liên hệ</span>
            <h2>Cần hỗ trợ? <span className="text-primary">Liên hệ ngay</span></h2>
            <p>Đội ngũ TennisCourt luôn sẵn sàng hỗ trợ bạn trong quá trình đặt sân và thanh toán</p>
          </motion.div>

          <Row gutter={[24, 24]}>
            {contactMethods.map((method, index) => (
              <Col xs={24} md={8} key={method.title}>
                <motion.div
                  className="contact-card"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.1 }}
                >
                  <div className="contact-card-icon">{method.icon}</div>
                  <h3>{method.title}</h3>
                  <p className="contact-card-value">{method.value}</p>
                  <span className="contact-card-note">{method.note}</span>
                </motion.div>
              </Col>
            ))}
          </Row>

          <div className="contact-actions">
            <Link to={ROUTES.CONTACT}>
              <Button size="large" className="btn-contact-outline">
                Trang liên hệ chi tiết
                <ArrowRightOutlined />
              </Button>
            </Link>
          </div>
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
