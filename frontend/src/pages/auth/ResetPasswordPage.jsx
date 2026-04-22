import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Form, Input, Button, message, Alert } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { API_ENDPOINTS, ROUTES } from '../../utils/constants';
import {
  clearPendingForgotPasswordPayload,
  loadPendingForgotPasswordPayload,
} from './forgotPasswordStorage';
import './AuthPages.css';

const ResetPasswordPage = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();

  const [submitting, setSubmitting] = useState(false);

  const fallbackEmail = useMemo(
    () => loadPendingForgotPasswordPayload()?.email || '',
    []
  );

  const emailFromState = location.state?.email || '';
  const pendingForgotPassword = loadPendingForgotPasswordPayload();
  const email = (emailFromState || fallbackEmail || '').trim().toLowerCase();
  const hasVerifiedOtp = Boolean(pendingForgotPassword?.otpVerifiedAt);

  useEffect(() => {
    if (email) {
      form.setFieldsValue({ email });
    }
  }, [email, form]);

  const onFinish = async (values) => {
    if (!email || !hasVerifiedOtp) {
      message.error('Vui lòng xác minh OTP trước khi đổi mật khẩu.');
      navigate(ROUTES.FORGOT_PASSWORD_VERIFY_OTP, { replace: true });
      return;
    }

    try {
      setSubmitting(true);

      await api.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
        email,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });

      clearPendingForgotPasswordPayload();
      message.success('Đặt lại mật khẩu thành công. Vui lòng đăng nhập.');

      navigate(ROUTES.LOGIN, {
        replace: true,
      });
    } catch (error) {
      // interceptor xử lý message
    } finally {
      setSubmitting(false);
    }
  };

  if (!email || !hasVerifiedOtp) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <motion.div
            className="auth-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Alert
              type="warning"
              showIcon
              message="Chưa xác minh OTP"
              description="Vui lòng quay lại trang xác minh OTP để tiếp tục đổi mật khẩu."
            />

            <div style={{ marginTop: 16 }}>
              <Button type="primary" block onClick={() => navigate(ROUTES.FORGOT_PASSWORD_VERIFY_OTP)}>
                Quay lại xác minh OTP
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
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
            <h1 className="auth-title">Đặt lại mật khẩu</h1>
            <p className="auth-subtitle">Nhập mật khẩu mới sau khi OTP đã được xác minh</p>
          </div>

          <Form
            form={form}
            name="reset-password"
            layout="vertical"
            requiredMark={false}
            className="auth-form"
            onFinish={onFinish}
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
              name="newPassword"
              label="Mật khẩu mới"
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
                { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' },
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="Nhập mật khẩu mới"
                className="auth-input"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="Xác nhận mật khẩu"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                  },
                }),
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="Nhập lại mật khẩu mới"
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
                Đổi mật khẩu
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

export default ResetPasswordPage;