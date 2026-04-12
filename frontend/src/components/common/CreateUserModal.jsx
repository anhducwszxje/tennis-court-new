import React, { useState } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import api from '../../services/api';

const { Option } = Select;

const CreateUserModal = ({ visible, onClose, onSuccess, currentRole }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // If currentRole is STAFF, they can only create USER.
  // If currentRole is ADMIN, they can create STAFF and USER.
  const isAdmin = currentRole === 'ADMIN';

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const requestPayload = {
        username: values.username,
        password: values.password,
        email: values.email,
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: values.phoneNumber,
        roles: values.role ? [values.role] : ['USER'],
      };

      const response = await api.post('/users', requestPayload);
      
      if (response.code === 0) {
        message.success('Tạo người dùng thành công!');
        form.resetFields();
        onSuccess();
        onClose();
      } else {
        message.error(response.message || 'Có lỗi xảy ra khi tạo người dùng.');
      }
    } catch (error) {
      if (error.name !== 'ValidationError') {
        console.error('Create user error:', error);
        message.error(error?.response?.data?.message || 'Có lỗi xảy ra. Tên đăng nhập hoặc email có thể đã tồn tại.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Tạo Người Dùng Mới"
      open={visible}
      onCancel={onClose}
      onOk={handleCreate}
      confirmLoading={loading}
      okText="Tạo mới"
      cancelText="Hủy"
      className="admin-modal-custom"
    >
      <Form form={form} layout="vertical" disabled={loading}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Form.Item
            name="firstName"
            label="Tên"
            rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
          >
            <Input placeholder="Tên" />
          </Form.Item>
          <Form.Item
            name="lastName"
            label="Họ"
            rules={[{ required: true, message: 'Vui lòng nhập họ' }]}
          >
            <Input placeholder="Họ" />
          </Form.Item>
        </div>

        <Form.Item
          name="username"
          label="Tên đăng nhập"
          rules={[
            { required: true, message: 'Vui lòng nhập tên đăng nhập' },
            { min: 3, message: 'Tên đăng nhập tối thiểu 3 ký tự' }
          ]}
        >
          <Input prefix={<UserOutlined />} placeholder="Ví dụ: nguyenvan_a" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Mật khẩu"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu' },
            { min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' }
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Vui lòng nhập email' },
            { type: 'email', message: 'Email không hợp lệ' }
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="example@gmail.com" />
        </Form.Item>

        <Form.Item
          name="phoneNumber"
          label="Số điện thoại"
          rules={[
            { required: true, message: 'Vui lòng nhập số điện thoại' },
            { pattern: /^0[0-9]{9,10}$/, message: 'Số điện thoại không hợp lệ' }
          ]}
        >
          <Input prefix={<PhoneOutlined />} placeholder="09xxxxxxx" />
        </Form.Item>

        {isAdmin && (
          <Form.Item
            name="role"
            label="Vai trò"
            initialValue="USER"
            rules={[{ required: true, message: 'Vui lòng chọn vai trò' }]}
          >
            <Select>
              <Option value="USER">User (Khách hàng)</Option>
              <Option value="STAFF">Staff (Nhân viên)</Option>
            </Select>
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
};

export default CreateUserModal;
