import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Form, Input, message } from 'antd';
import { MailOutlined, SafetyOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { API_ENDPOINTS, ROUTES } from '../../utils/constants';
import {
  loadPendingForgotPasswordPayload,
  markPendingForgotPasswordOtpVerified,
  savePendingForgotPasswordPayload,
} from './forgotPasswordStorage';
import './AuthPages.css';

const OTP_COOLDOWN_SECONDS = 60;

const maskEmail = (email = '') => {
  const [localPart, domainPart] = String(email).split('@');
  if (!localPart || !domainPart) {
    return email;
  }

  const visiblePrefix = localPart.slice(0, 2);
  return `${visiblePrefix}${'*'.repeat(Math.max(1, localPart.length - 2))}@${domainPart}`;
};

const VerifyForgotPasswordOtpPage = () => {
  const [form] = Form.useForm();
  const [pendingForgotPassword, setPendingForgotPassword] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const payload = loadPendingForgotPasswordPayload();

    if (!payload?.email) {
      message.warning('Vui lòng nhập email trước khi xác minh OTP.');
      navigate(ROUTES.FORGOT_PASSWORD, { replace: true });
      return;
    }

    if (payload.otpVerifiedAt) {
      navigate(ROUTES.RESET_PASSWORD, { replace: true });
      return;
    }

    setPendingForgotPassword(payload);

    const elapsedSeconds = Math.floor((Date.now() - (payload.requestedAt || Date.now())) / 1000);
    setCooldown(Math.max(0, OTP_COOLDOWN_SECONDS - elapsedSeconds));
    form.setFieldsValue({ email: payload.email });
  }, [form, navigate]);

  useEffect(() => {
    if (cooldown <= 0) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setCooldown((previous) => (previous > 0 ? previous - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  const maskedEmail = useMemo(
    () => maskEmail(pendingForgotPassword?.email || ''),
    [pendingForgotPassword?.email],
  );

  const handleVerifyOtp = async (values) => {
    if (!pendingForgotPassword) {
      return;
    }

    try {
      setSubmitting(true);

      await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD_VERIFY_OTP, {
        email: pendingForgotPassword.email,
        otpCode: values.otpCode.trim(),
      });

      const updatedPayload = markPendingForgotPasswordOtpVerified(pendingForgotPassword);
      setPendingForgotPassword(updatedPayload);
      message.success('Xác minh OTP thành công. Bạn có thể đổi mật khẩu ngay bây giờ.');
      navigate(ROUTES.RESET_PASSWORD, { replace: true });
    } catch (error) {
      // interceptor xử lý message
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!pendingForgotPassword) {
      return;
    }

    try {
      setResending(true);

      await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD_RESEND_OTP, {
        email: pendingForgotPassword.email,
      });

      const updatedPayload = savePendingForgotPasswordPayload({
        email: pendingForgotPassword.email,
      });
      setPendingForgotPassword(updatedPayload);
      setCooldown(OTP_COOLDOWN_SECONDS);
      message.success('Đã gửi lại mã OTP tới email của bạn.');
    } catch (error) {
      // interceptor xử lý message
    } finally {
      setResending(false);
    }
  };

  const handleBackToForgotPassword = () => {
    navigate(ROUTES.FORGOT_PASSWORD, { replace: true });
  };

  if (!pendingForgotPassword) {
    return null;
  }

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
            <h1 className="auth-title">Xác minh OTP</h1>
            <p className="auth-subtitle">Nhập mã OTP đã gửi tới email để mở khóa bước đổi mật khẩu</p>
          </div>

          <p className="auth-otp-hint auth-otp-hint-center">
            OTP đã được gửi đến <strong>{maskedEmail}</strong>
          </p>

          <Form
            form={form}
            name="verify-forgot-password-otp"
            onFinish={handleVerifyOtp}
            layout="vertical"
            requiredMark={false}
            className="auth-form"
          >
            <Form.Item label="Email" name="email">
              <Input
                size="large"
                prefix={<MailOutlined />}
                disabled
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="otpCode"
              rules={[
                { required: true, message: 'Vui lòng nhập mã OTP!' },
                { pattern: /^\d{6}$/, message: 'Mã OTP phải gồm 6 chữ số!' },
              ]}
            >
              <Input
                size="large"
                prefix={<SafetyOutlined />}
                placeholder="Nhập mã OTP 6 chữ số"
                className="auth-input"
                maxLength={6}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={submitting}
                className="auth-submit-btn"
              >
                Xác minh OTP
              </Button>
            </Form.Item>
          </Form>

          <div className="auth-inline-actions">
            <Button
              icon={<MailOutlined />}
              size="large"
              loading={resending}
              disabled={cooldown > 0}
              onClick={handleResendOtp}
              className="auth-secondary-btn"
            >
              {cooldown > 0 ? `Gửi lại OTP sau ${cooldown}s` : 'Gửi lại OTP'}
            </Button>

            <Button
              type="link"
              onClick={handleBackToForgotPassword}
              className="auth-text-link-btn"
            >
              Quay lại nhập email
            </Button>
          </div>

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

export default VerifyForgotPasswordOtpPage;
