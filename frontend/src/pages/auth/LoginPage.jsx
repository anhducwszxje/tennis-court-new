import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Checkbox, Divider, Alert } from 'antd';
import { UserOutlined, LockOutlined, GoogleOutlined, FacebookOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { BACKEND_URL, ROUTES } from '../../utils/constants';
import api from '../../services/api';
import './AuthPages.css';

/**
 * LoginPage Component - Trang đăng nhập theo style Fuzio.
 */
const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const { login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const oauth2Error = new URLSearchParams(location.search).get('oauth2Error');
  const oauth2ErrorDescription = new URLSearchParams(location.search).get('oauth2ErrorDescription');

  // Redirect về trang trước đó sau khi login
  const from = location.state?.from || ROUTES.HOME;

  const handleGoogleLogin = () => {
    sessionStorage.setItem('oauth2_redirect_to', from);
    window.location.href = `${BACKEND_URL}/oauth2/authorization/google`;
  };

  const handleFacebookLogin = () => {
    sessionStorage.setItem('oauth2_redirect_to', from);
    window.location.href = `${BACKEND_URL}/oauth2/authorization/facebook`;
  };

  const onFinish = async (values) => {
    try {
      setLoading(true);

      // Gọi API login
      const response = await api.post('/auth/login', {
        username: values.username,
        password: values.password,
      });

      if (response.code === 0) {
        // API trả về: accessToken, refreshToken, username, email, userId
        const { accessToken, username, email, userId } = response.result;

        // Tạo user object để lưu vào context
        const userData = {
          userId,
          username,
          email,
        };

        login(userData, accessToken);
        navigate(from, { replace: true });
      }
    } catch (error) {
      // Error đã được xử lý trong api.js interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <div className="auth-logo">
            <span className="logo-icon">🎾</span>
            <span className="logo-text">Tennis<span className="logo-highlight">Court</span></span>
          </div>

          {/* Title */}
          <div className="auth-header">
            <h1 className="auth-title">Chào mừng trở lại!</h1>
            <p className="auth-subtitle">Đăng nhập để tiếp tục đặt sân tennis</p>
          </div>

          {oauth2Error && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              message={
                oauth2Error === 'access_denied'
                  ? 'Bạn đã từ chối quyền đăng nhập Facebook.'
                  : `Đăng nhập mạng xã hội thất bại (${oauth2Error}).`
              }
              description={oauth2ErrorDescription || undefined}
            />
          )}

          {/* Form */}
          <Form
            name="login"
            onFinish={onFinish}
            layout="vertical"
            requiredMark={false}
            className="auth-form"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Tên đăng nhập hoặc Email"
                size="large"
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Mật khẩu"
                size="large"
                className="auth-input"
              />
            </Form.Item>

            <div className="auth-options">
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox className="auth-checkbox">Ghi nhớ đăng nhập</Checkbox>
              </Form.Item>
              <Link to={ROUTES.FORGOT_PASSWORD} className="auth-link">
                Quên mật khẩu?
              </Link>
            </div>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
                className="auth-submit-btn"
              >
                Đăng nhập
              </Button>
            </Form.Item>
          </Form>

          {/* Social Login */}
          <Divider className="auth-divider">
            <span>hoặc đăng nhập với</span>
          </Divider>

          <div className="social-buttons">
            <Button
              icon={<GoogleOutlined />}
              size="large"
              className="social-btn"
              onClick={handleGoogleLogin}
            >
              Google
            </Button>
            <Button
              icon={<FacebookOutlined />}
              size="large"
              className="social-btn"
              onClick={handleFacebookLogin}
            >
              Facebook
            </Button>
          </div>

          {/* Register Link */}
          <p className="auth-footer">
            Chưa có tài khoản?{' '}
            <Link to={ROUTES.REGISTER} className="auth-link-primary">
              Đăng ký ngay
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Background */}
      <div className="auth-background">
        <img
          src="https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=1920"
          alt="Tennis"
        />
        <div className="auth-bg-overlay"></div>
      </div>
    </div>
  );
};

export default LoginPage;
