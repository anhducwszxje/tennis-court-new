import React from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Input, Button, Space } from 'antd';
import {
  FacebookOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  TwitterOutlined,
  SendOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import { APP_INFO, ROUTES } from '../../utils/constants';
import './Footer.css';

/**
 * Footer Component - Chân trang theo style Fuzio (Dark, Modern).
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { label: 'Trang chủ', path: ROUTES.HOME },
    { label: 'Sân Tennis', path: ROUTES.COURTS },
    { label: 'Đặt sân', path: ROUTES.COURTS },
    { label: 'Bảng giá', path: ROUTES.PRICING },
    { label: 'Liên hệ', path: ROUTES.CONTACT },
  ];

  const supportLinks = [
    { label: 'Hướng dẫn đặt sân', path: ROUTES.GUIDE },
    { label: 'Câu hỏi thường gặp', path: ROUTES.FAQ },
    { label: 'Chính sách hoàn tiền', path: ROUTES.REFUND_POLICY },
    { label: 'Điều khoản sử dụng', path: ROUTES.TERMS },
    { label: 'Chính sách bảo mật', path: ROUTES.PRIVACY },
  ];

  return (
    <footer className="footer">
      {/* Newsletter Section */}
      <div className="footer-newsletter">
        <div className="container">
          <Row gutter={[32, 32]} align="middle">
            <Col xs={24} md={12}>
              <h3 className="newsletter-title">
                Đăng ký nhận <span className="text-primary">tin tức</span>
              </h3>
              <p className="newsletter-desc">
                Nhận thông báo về khuyến mãi và sự kiện tennis mới nhất
              </p>
            </Col>
            <Col xs={24} md={12}>
              <div className="newsletter-form">
                <Input
                  placeholder="Nhập email của bạn"
                  className="newsletter-input"
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  className="newsletter-btn"
                  size="large"
                >
                  Đăng ký
                </Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Main Footer */}
      <div className="footer-main">
        <div className="container">
          <Row gutter={[48, 48]}>
            {/* Brand Column */}
            <Col xs={24} sm={24} md={8} lg={8}>
              <div className="footer-brand">
                <Link to={ROUTES.HOME} className="footer-logo">
                  <span className="logo-icon">🎾</span>
                  <span className="logo-text">
                    Tennis<span className="logo-highlight">Court</span>
                  </span>
                </Link>
                <p className="footer-desc">
                  Hệ thống đặt sân tennis online hàng đầu Việt Nam.
                  Đặt sân dễ dàng, nhanh chóng với nhiều ưu đãi hấp dẫn.
                </p>
                <div className="footer-social">
                  <a href={APP_INFO.SOCIAL.FACEBOOK} target="_blank" rel="noopener noreferrer" className="social-link">
                    <FacebookOutlined />
                  </a>
                  <a href={APP_INFO.SOCIAL.INSTAGRAM} target="_blank" rel="noopener noreferrer" className="social-link">
                    <InstagramOutlined />
                  </a>
                  <a href={APP_INFO.SOCIAL.YOUTUBE} target="_blank" rel="noopener noreferrer" className="social-link">
                    <YoutubeOutlined />
                  </a>
                  <a href="#" className="social-link">
                    <TwitterOutlined />
                  </a>
                </div>
              </div>
            </Col>

            {/* Quick Links */}
            <Col xs={12} sm={12} md={5} lg={5}>
              <div className="footer-links">
                <h4 className="footer-title">Liên kết nhanh</h4>
                <ul className="footer-list">
                  {quickLinks.map((link, index) => (
                    <li key={index}>
                      <Link to={link.path}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Col>

            {/* Support Links */}
            <Col xs={12} sm={12} md={5} lg={5}>
              <div className="footer-links">
                <h4 className="footer-title">Hỗ trợ</h4>
                <ul className="footer-list">
                  {supportLinks.map((link, index) => (
                    <li key={index}>
                      <Link to={link.path}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Col>

            {/* Contact Info */}
            <Col xs={24} sm={24} md={6} lg={6}>
              <div className="footer-contact">
                <h4 className="footer-title">Liên hệ</h4>
                <ul className="contact-list">
                  <li>
                    <PhoneOutlined className="contact-icon" />
                    <div>
                      <span className="contact-label">Hotline</span>
                      <a href={`tel:${APP_INFO.CONTACT.PHONE}`}>{APP_INFO.CONTACT.PHONE}</a>
                    </div>
                  </li>
                  <li>
                    <MailOutlined className="contact-icon" />
                    <div>
                      <span className="contact-label">Email</span>
                      <a href={`mailto:${APP_INFO.CONTACT.EMAIL}`}>{APP_INFO.CONTACT.EMAIL}</a>
                    </div>
                  </li>
                  <li>
                    <EnvironmentOutlined className="contact-icon" />
                    <div>
                      <span className="contact-label">Địa chỉ</span>
                      <span>{APP_INFO.CONTACT.ADDRESS}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div className="container">
          <Row justify="space-between" align="middle">
            <Col xs={24} md={12}>
              <p className="copyright">
                © {currentYear} {APP_INFO.NAME}. Bản quyền thuộc về Group 5 - PTIT.
              </p>
            </Col>
            <Col xs={24} md={12}>
              <div className="footer-bottom-links">
                <Link to={ROUTES.TERMS}>Điều khoản</Link>
                <span className="divider">|</span>
                <Link to={ROUTES.PRIVACY}>Bảo mật</Link>
                <span className="divider">|</span>
                <Link to={ROUTES.COOKIES}>Cookies</Link>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

