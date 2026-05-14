import React, { useEffect, useMemo, useState } from 'react';
import { Card, Form, Input, Button, Row, Col, Tag, Space, message, Skeleton, Alert } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined, SaveOutlined, WarningOutlined } from '@ant-design/icons';
import { get, put } from '../../services/api';
import { API_ENDPOINTS } from '../../utils/constants';
import { useApp } from '../../context/AppContext';
import './ProfilePage.css';

const ProfilePage = () => {
  const [form] = Form.useForm();
  const { updateUser } = useApp();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);

  const roleLabel = useMemo(() => {
    const roleName = profile?.role || profile?.roles?.[0]?.name || profile?.roles?.[0] || 'USER';
    if (roleName === 'ADMIN') return 'Quản trị viên';
    if (roleName === 'STAFF') return 'Nhân viên';
    return 'Khách hàng';
  }, [profile]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await get('/users/myInfo');
      const user = res?.result;
      if (!user?.id) {
        throw new Error('Thiếu thông tin người dùng');
      }

      setProfile(user);
      form.setFieldsValue({
        username: user.username || '',
        email: user.email || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phoneNumber || '',
        currentPassword: '',
        password: '',
        confirmPassword: '',
      });
    } catch (error) {
      message.error(error?.message || 'Không thể tải thông tin tài khoản');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (values) => {
    if (!profile?.id) return;

    if (values.password && values.password !== values.confirmPassword) {
      message.warning('Mật khẩu xác nhận không khớp');
      return;
    }

    if (values.password?.trim() && values.currentPassword?.trim() === values.password?.trim()) {
      message.warning('Mật khẩu mới không được trùng với mật khẩu cũ');
      return;
    }

    const payload = {
      firstName: values.firstName?.trim() || null,
      lastName: values.lastName?.trim() || null,
      phoneNumber: values.phoneNumber?.trim() || null,
      currentPassword: values.currentPassword?.trim() || null,
      password: values.password?.trim() || null,
    };

    setSaving(true);
    try {
      const res = await put(API_ENDPOINTS.USERS.BY_ID(profile.id), payload);
      const updated = res?.result;
      setProfile(updated);
      updateUser({
        firstName: updated?.firstName || '',
        lastName: updated?.lastName || '',
        phoneNumber: updated?.phoneNumber || '',
      });
      message.success('Cập nhật tài khoản thành công');
      form.setFieldsValue({ password: '', confirmPassword: '', currentPassword: '' });
    } catch (error) {
      message.destroy();
      const errorMsg = error?.response?.data?.message || error?.message || 'Cập nhật tài khoản thất bại';
      message.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-shell">
        <div className="profile-header">
          <h1 className="profile-title">Cài đặt tài khoản</h1>
          <p className="profile-subtitle">Xem và cập nhật thông tin cá nhân cho tài khoản đang đăng nhập.</p>
        </div>

        {loading ? (
          <Card className="profile-card">
            <Skeleton active paragraph={{ rows: 6 }} />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={8}>
              <Card className="profile-card profile-summary" bordered={false}>
                <Space direction="vertical" size={12} style={{ width: '100%' }}>
                  <div>
                    <p className="profile-label">Tên đăng nhập</p>
                    <p className="profile-value">{profile?.username || '—'}</p>
                  </div>
                  <div>
                    <p className="profile-label">Email</p>
                    <p className="profile-value">{profile?.email || '—'}</p>
                  </div>
                  <div>
                    <p className="profile-label">Vai trò</p>
                    <Tag color="geekblue">{roleLabel}</Tag>
                  </div>
                </Space>
              </Card>
            </Col>

            <Col xs={24} lg={16}>
              <Card className="profile-card" bordered={false}>
                {profile?.provider && (
                  <Alert
                    type="info"
                    icon={<WarningOutlined style={{ color: '#ffc107', fontSize: '20px' }} />}
                    message={`Tài khoản đăng nhập bằng ${profile.provider.charAt(0).toUpperCase() + profile.provider.slice(1)}`}
                    description="Tài khoản đăng nhập bằng Google không thể đổi mật khẩu. Vui lòng sử dụng dịch vụ của nhà cung cấp để quản lý mật khẩu."
                    showIcon
                    style={{ marginBottom: '20px', backgroundColor: '#003d82', borderColor: '#001a4d', color: 'white' }}
                  />
                )}
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSubmit}
                  autoComplete="off"
                >
                  <Row gutter={12}>
                    <Col xs={24} md={12}>
                      <Form.Item label="Tên đăng nhập" name="username">
                        <Input prefix={<UserOutlined />} disabled />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item label="Email" name="email">
                        <Input prefix={<MailOutlined />} disabled />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={12}>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="Họ"
                        name="lastName"
                        rules={[{ max: 50, message: 'Họ tối đa 50 ký tự' }]}
                      >
                        <Input placeholder="Nhập họ" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="Tên"
                        name="firstName"
                        rules={[{ max: 50, message: 'Tên tối đa 50 ký tự' }]}
                      >
                        <Input placeholder="Nhập tên" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    label="Số điện thoại"
                    name="phoneNumber"
                    rules={[
                      { pattern: /^$|^0[0-9]{9,10}$/, message: 'Số điện thoại không hợp lệ' },
                    ]}
                  >
                    <Input prefix={<PhoneOutlined />} placeholder="VD: 0912345678" />
                  </Form.Item>

                  {!profile?.provider && (
                    <>
                      <Form.Item
                        label="Mật khẩu hiện tại"
                        name="currentPassword"
                      >
                        <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu hiện tại để xác thực" />
                      </Form.Item>

                      <Row gutter={12}>
                        <Col xs={24} md={12}>
                          <Form.Item
                            label="Mật khẩu mới"
                            name="password"
                            rules={[{ min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' }]}
                          >
                            <Input.Password 
                              prefix={<LockOutlined />} 
                              placeholder="Để trống nếu không đổi" 
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                          <Form.Item
                            label="Xác nhận mật khẩu"
                            name="confirmPassword"
                            dependencies={['password']}
                            rules={[
                              ({ getFieldValue }) => ({
                                validator(_, value) {
                                  const password = getFieldValue('password');
                                  if (!password && !value) {
                                    return Promise.resolve();
                                  }
                                  if (password === value) {
                                    return Promise.resolve();
                                  }
                                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
                                },
                              }),
                            ]}
                          >
                            <Input.Password prefix={<LockOutlined />} placeholder="Nhập lại mật khẩu mới" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </>
                  )}

                  <div className="profile-actions">
                    <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
                      Lưu thay đổi
                    </Button>
                  </div>
                </Form>
              </Card>
            </Col>
          </Row>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;

