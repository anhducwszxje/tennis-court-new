import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, message } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { ROUTES } from '../../utils/constants';
import api from '../../services/api';
import {
  clearPendingRegisterPayload,
  loadPendingRegisterPayload,
  savePendingRegisterPayload,
} from './registerOtpStorage';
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

// trang xác minh OTP - bước 2
const VerifyRegisterOtpPage = () => {
  const [form] = Form.useForm();
  const [pendingRegister, setPendingRegister] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const payload = loadPendingRegisterPayload();

    if (!payload) {
      message.warning('Vui lòng nhập thông tin đăng ký trước khi xác minh OTP.');
      navigate(ROUTES.REGISTER, { replace: true });
      return;
    }

    setPendingRegister(payload);

    const elapsedSeconds = Math.floor((Date.now() - (payload.requestedAt || Date.now())) / 1000);
    setCooldown(Math.max(0, OTP_COOLDOWN_SECONDS - elapsedSeconds));
  }, [navigate]);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setCooldown((previous) => (previous > 0 ? previous - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  const maskedEmail = useMemo(
    () => maskEmail(pendingRegister?.email || ''),
    [pendingRegister?.email],
  );

  const handleVerifyOtp = async (values) => {
    if (!pendingRegister) {
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post('/auth/register', {
        ...pendingRegister,
        otpCode: values.otpCode,
      });

      if (response.code === 0) {
        clearPendingRegisterPayload();
        message.success('Xác minh thành công! Bạn có thể đăng nhập ngay bây giờ.');
        navigate(ROUTES.LOGIN, { replace: true });
      }
    } catch (error) {
      // Error đã được xử lý trong api.js interceptor
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!pendingRegister) {
      return;
    }

    try {
      setResending(true);

      await api.post('/auth/register/request-otp', {
        username: pendingRegister.username,
        email: pendingRegister.email,
      });

      const updatedPayload = savePendingRegisterPayload({
        ...pendingRegister,
      });
      setPendingRegister(updatedPayload);
      setCooldown(OTP_COOLDOWN_SECONDS);
      message.success('Đã gửi lại mã OTP tới email của bạn.');
    } catch (error) {
      // Error đã được xử lý trong api.js interceptor
    } finally {
      setResending(false);
    }
  };

  const handleBackToRegister = () => {
    if (!pendingRegister) {
      navigate(ROUTES.REGISTER, { replace: true });
      return;
    }

    navigate(ROUTES.REGISTER, {
      replace: true,
      state: {
        formData: pendingRegister,
      },
    });
  };

  if (!pendingRegister) {
    return null;
  }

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
            <h1 className="auth-title">Xác minh OTP</h1>
            <p className="auth-subtitle">Nhập mã OTP đã gửi tới email để hoàn tất đăng ký</p>
          </div>

          <p className="auth-otp-hint auth-otp-hint-center">
            OTP đã được gửi đến <strong>{maskedEmail}</strong>
          </p>

          <Form
            form={form}
            name="verify-register-otp"
            onFinish={handleVerifyOtp}
            layout="vertical"
            requiredMark={false}
            className="auth-form"
          >
            <Form.Item
              name="otpCode"
              rules={[
                { required: true, message: 'Vui lòng nhập mã OTP!' },
                { pattern: /^\d{6}$/, message: 'Mã OTP phải gồm 6 chữ số!' },
              ]}
            >
              <Input
                prefix={<LockOutlined />}
                placeholder="Nhập mã OTP 6 chữ số"
                size="large"
                maxLength={6}
                className="auth-input"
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
                Xác minh và hoàn tất đăng ký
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
              onClick={handleBackToRegister}
              className="auth-text-link-btn"
            >
              Quay lại chỉnh sửa thông tin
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
        <img
          src="https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=1920"
          alt="Tennis"
        />
        <div className="auth-bg-overlay"></div>
      </div>
    </div>
  );
};

export default VerifyRegisterOtpPage;
