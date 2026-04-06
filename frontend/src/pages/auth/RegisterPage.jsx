import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Checkbox, Divider, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, GoogleOutlined, FacebookOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { BACKEND_URL, ROUTES } from '../../utils/constants';
import api from '../../services/api';
import './AuthPages.css';

// trang đăng ký
const RegisterPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = () => {
    sessionStorage.setItem('oauth2_redirect_to', ROUTES.HOME);
    window.location.href = `${BACKEND_URL}/oauth2/authorization/google`;
  };

  const handleFacebookLogin = () => {
    sessionStorage.setItem('oauth2_redirect_to', ROUTES.HOME);
    window.location.href = `${BACKEND_URL}/oauth2/authorization/facebook`;
  };

  const onFinish = async (values) => {
    try {
      setLoading(true);

      const response = await api.post('/auth/register', {
        username: values.username,
        email: values.email,
        password: values.password,
        phoneNumber: values.phone,
        firstName: values.firstName,
        lastName: values.lastName,
      });

      if (response.code === 0) {
        message.success('Đăng ký thành công! Vui lòng đăng nhập.');
        navigate(ROUTES.LOGIN);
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
          <div className="auth-logo">
            <span className="logo-icon">🎾</span>
            <span className="logo-text">Tennis<span className="logo-highlight">Court</span></span>
          </div>

          <div className="auth-header">
            <h1 className="auth-title">Tạo tài khoản</h1>
            <p className="auth-subtitle">Đăng ký để bắt đầu đặt sân tennis</p>
          </div>

          <Form
            name="register"
            onFinish={onFinish}
            layout="vertical"
            requiredMark={false}
            className="auth-form"
          >
            <Form.Item
              name="username"
              rules={[
                { required: true, message: 'Vui lòng nhập tên đăng nhập!' },
                { min: 3, message: 'Tên đăng nhập phải có ít nhất 3 ký tự!' }
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Tên đăng nhập"
                size="large"
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="Email"
                size="large"
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="phone"
              rules={[
                { pattern: /^0[0-9]{9,10}$/, message: 'Số điện thoại không hợp lệ!' }
              ]}
            >
              <Input
                prefix={<PhoneOutlined />}
                placeholder="Số điện thoại (tùy chọn)"
                size="large"
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu!' },
                { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Mật khẩu"
                size="large"
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Mật khẩu không khớp!'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Xác nhận mật khẩu"
                size="large"
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="agreement"
              valuePropName="checked"
              rules={[
                {
                  validator: (_, value) =>
                    value ? Promise.resolve() : Promise.reject(new Error('Vui lòng đồng ý với điều khoản!')),
                },
              ]}
            >
              <Checkbox className="auth-checkbox">
                Tôi đồng ý với <Link to="/terms">Điều khoản sử dụng</Link> và{' '}
                <Link to="/privacy">Chính sách bảo mật</Link>
              </Checkbox>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
                className="auth-submit-btn"
              >
                Đăng ký
              </Button>
            </Form.Item>
          </Form>

          <Divider className="auth-divider">
            <span>hoặc đăng ký với</span>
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

          <p className="auth-footer">
            Đã có tài khoản?{' '}
            <Link to={ROUTES.LOGIN} className="auth-link-primary">
              Đăng nhập
            </Link>
          </p>
        </motion.div>
      </div>

      <div className="auth-background">
        <img src="https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=1920" alt="Tennis" />
        <div className="auth-bg-overlay"></div>
      </div>
    </div>
  );
};

export default RegisterPage;
