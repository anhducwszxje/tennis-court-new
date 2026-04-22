import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, message } from 'antd';
import { MailOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { API_ENDPOINTS, ROUTES } from '../../utils/constants';
import { savePendingForgotPasswordPayload } from './forgotPasswordStorage';
import './AuthPages.css';

const ForgotPasswordPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    const email = values.email.trim().toLowerCase();

    try {
      setLoading(true);

      await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        email,
      });

      savePendingForgotPasswordPayload({ email });

      message.success('Nếu email tồn tại trong hệ thống, mã OTP đã được gửi.');

      navigate(ROUTES.FORGOT_PASSWORD_VERIFY_OTP, {
        state: { email },
        replace: true,
      });
    } catch (error) {
      // global interceptor đã xử lý message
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
          transition={{ duration: 0.4 }}
        >
          <div className="auth-logo">
            <span className="logo-icon">🎾</span>
            <span className="logo-text">
              Tennis<span className="logo-highlight">Court</span>
            </span>
          </div>

          <div className="auth-header">
            <h1 className="auth-title">Quên mật khẩu</h1>
            <p className="auth-subtitle">
              Nhập email để nhận mã OTP khôi phục mật khẩu
            </p>
          </div>

          <Form
            form={form}
            name="forgot-password"
            layout="vertical"
            requiredMark={false}
            className="auth-form"
            onFinish={onFinish}
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' },
              ]}
            >
              <Input
                size="large"
                prefix={<MailOutlined />}
                placeholder="Nhập email"
                className="auth-input"
              />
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
                Gửi OTP
              </Button>
            </Form.Item>
          </Form>

          <p className="auth-footer">
            Quay lại{' '}
            <Link to={ROUTES.LOGIN} className="auth-link-primary">
              Đăng nhập
            </Link>
          </p>
        </motion.div>
      </div>

      <div className="auth-background">
        <img
          src="https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=1920"
          alt="Tennis"
        />
        <div className="auth-bg-overlay"></div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;