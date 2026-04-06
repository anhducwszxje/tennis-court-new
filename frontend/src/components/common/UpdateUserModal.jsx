import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import api from '../../services/api';

const { Option } = Select;

const UpdateUserModal = ({ visible, onClose, onSuccess, currentRole, user }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const isAdmin = currentRole === 'ADMIN';

  useEffect(() => {
    if (visible && user) {
      const role = user.roles?.[0]?.name || user.roles?.[0] || 'USER';
      form.setFieldsValue({
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phone || user.phoneNumber,
        role: role,
      });
    }
  }, [visible, user, form]);

  const handleUpdate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const requestPayload = {
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: values.phoneNumber,
      };

      if (values.password) {
        requestPayload.password = values.password;
      }

      // Only Admin can change roles
      if (isAdmin && values.role) {
        requestPayload.roles = [values.role];
      }

      const response = await api.put(`/users/${user.userId || user.id}`, requestPayload);
      
      if (response.code === 0) {
        message.success('Cập nhật người dùng thành công!');
        form.resetFields();
        onSuccess();
        onClose();
      } else {
        message.error(response.message || 'Có lỗi xảy ra khi cập nhật.');
      }
    } catch (error) {
      if (error.name !== 'ValidationError') {
        console.error('Update user error:', error);
        message.error(error?.response?.data?.message || 'Có lỗi xảy ra, quyền truy cập có thể bị từ chối.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={`Cập nhật Người Dùng #${user?.userId || user?.id}`}
      open={visible}
      onCancel={onClose}
      onOk={handleUpdate}
      confirmLoading={loading}
      okText="Lưu Thay Đổi"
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
          name="phoneNumber"
          label="Số điện thoại"
          rules={[
            { pattern: /^0[0-9]{9,10}$/, message: 'Số điện thoại không hợp lệ' }
          ]}
        >
          <Input prefix={<PhoneOutlined />} placeholder="09xxxxxxx" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Mật khẩu mới (Tùy chọn)"
          rules={[
            { min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' }
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Nhập nếu muốn đổi mật khẩu" />
        </Form.Item>

        {isAdmin && (
          <Form.Item
            name="role"
            label="Vai trò"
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

export default UpdateUserModal;
