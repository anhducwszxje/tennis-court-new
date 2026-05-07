import React, { useState, useEffect, useMemo } from 'react';
import { Button, Modal, Form, Input, InputNumber, Switch, message, Popconfirm, Pagination } from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  MinusCircleOutlined,
  ToolOutlined,
  SearchOutlined,
  AppstoreOutlined,
  CheckCircleFilled,
  StopOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import api from '../../../services/api';
import '../AdminPages.css';

const AdminExtraServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priceSort, setPriceSort] = useState('NONE');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await api.get('/extra-services');
      setServices(res || []);
    } catch (error) {
      message.error('Không thể tải danh sách dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    form.resetFields();
    setEditingId(null);
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    form.setFieldsValue(record);
    setEditingId(record.id);
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/extra-services/${id}`);
      message.success('Xóa dịch vụ thành công');
      fetchServices();
    } catch (error) {
      message.error('Xóa dịch vụ thất bại');
    }
  };

  const showDeleteConfirm = (id) => {
    Modal.confirm({
      title: 'Xác nhận xóa dịch vụ',
      content: 'Bạn có chắc chắn muốn xóa dịch vụ này không?',
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      centered: true,
      onOk() {
        handleDelete(id);
      },
    });
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingId) {
        await api.put(`/extra-services/${editingId}`, values);
        message.success('Cập nhật dịch vụ thành công');
      } else {
        await api.post('/extra-services', values);
        message.success('Thêm dịch vụ thành công');
      }
      setIsModalVisible(false);
      fetchServices();
    } catch (error) {
      if (error.errorFields) return;
      message.error('Có lỗi xảy ra khi lưu dịch vụ');
    }
  };

  const filteredServices = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();

    let result = [...services].filter((svc) => {
      const matchKeyword =
        !keyword ||
        String(svc?.name || '').toLowerCase().includes(keyword) ||
        String(svc?.description || '').toLowerCase().includes(keyword);

      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && svc?.active === true) ||
        (statusFilter === 'INACTIVE' && svc?.active === false);

      return matchKeyword && matchStatus;
    });

    if (priceSort === 'ASC') {
      result.sort((a, b) => Number(a?.price || 0) - Number(b?.price || 0));
    }

    if (priceSort === 'DESC') {
      result.sort((a, b) => Number(b?.price || 0) - Number(a?.price || 0));
    }

    return result;
  }, [services, searchText, statusFilter, priceSort]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, statusFilter, priceSort]);

  const paginatedServices = useMemo(() => {
    return filteredServices.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredServices, currentPage]);

  const totalServices = services.length;
  const activeServices = services.filter((svc) => svc?.active === true).length;
  const inactiveServices = totalServices - activeServices;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="admin-page-header">
        <div className="admin-page-header-left">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ToolOutlined style={{ color: '#1677ff' }} />
            Quản lý Dịch vụ thêm
          </h2>
          <p>Quản lý các dịch vụ đi kèm khi đặt sân (ví dụ: Thuê vợt, Thuê bóng...)</p>
        </div>
        <div className="admin-page-header-right">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="large"
            style={{ borderRadius: 6, backgroundColor: '#00b96b' }}
          >
            Thêm dịch vụ
          </Button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div className="admin-data-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AppstoreOutlined style={{ color: '#1677ff', fontSize: 18 }} />
            <span style={{ color: 'var(--infra-on-surface-variant)', fontWeight: 600 }}>Tổng dịch vụ</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: 'var(--infra-on-surface)' }}>{totalServices}</div>
        </div>

        <div className="admin-data-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircleFilled style={{ color: '#52c41a', fontSize: 18 }} />
            <span style={{ color: 'var(--infra-on-surface-variant)', fontWeight: 600 }}>Đang hoạt động</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: 'var(--infra-on-surface)' }}>{activeServices}</div>
        </div>

        <div className="admin-data-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <StopOutlined style={{ color: '#8c8f99', fontSize: 18 }} />
            <span style={{ color: 'var(--infra-on-surface-variant)', fontWeight: 600 }}>Tạm khóa</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, color: 'var(--infra-on-surface)' }}>{inactiveServices}</div>
        </div>

      </div>

      <div className="admin-filter-bar">
        <div className="admin-filter-search">
          <SearchOutlined className="filter-search-icon" />
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Tìm theo tên hoặc mô tả dịch vụ..."
          />
        </div>

        <select
          className="admin-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="INACTIVE">Tạm khóa</option>
        </select>

        <select
          className="admin-filter-select"
          value={priceSort}
          onChange={(e) => setPriceSort(e.target.value)}
        >
          <option value="NONE">Sắp xếp giá</option>
          <option value="ASC">Giá tăng dần</option>
          <option value="DESC">Giá giảm dần</option>
        </select>
      </div>

      <div className="admin-data-card">
        {loading ? (
          <div className="admin-loading">
            <div className="loading-spinner" />
          </div>
        ) : (
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên dịch vụ</th>
                <th>Mô tả</th>
                <th>Giá tiền</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {paginatedServices.map(svc => (
                <tr key={svc.id}>
                  <td className="infra-id">#{svc.id}</td>
                  <td className="infra-price">{svc.name}</td>
                  <td className="infra-subtitle">{svc.description}</td>
                  <td className="infra-price">{new Intl.NumberFormat('vi-VN').format(svc.price)} đ</td>
                  <td>
                    <span style={{ color: svc.active ? '#52c41a' : '#8c8f99', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {svc.active ? <CheckCircleOutlined /> : <MinusCircleOutlined />}
                      {svc.active ? 'Hoạt động' : 'Tạm khóa'}
                    </span>
                  </td>
                  <td>
                      <div className="table-actions">
                        <button className="table-action-btn" title="Chỉnh sửa" onClick={() => handleEdit(svc)}>
                          <EditOutlined />
                        </button>
                        <button className="table-action-btn danger" title="Xóa" onClick={() => showDeleteConfirm(svc.id)}>
                          <DeleteOutlined />
                        </button>
                      </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && filteredServices.length > 0 && (
        <div className="admin-table-footer" style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="admin-table-count">
            Hiển thị {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredServices.length)} trong {filteredServices.length} dịch vụ
          </div>
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredServices.length}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
          />
        </div>
      )}

      <Modal
        title={editingId ? 'Cập nhật dịch vụ' : 'Thêm dịch vụ mới'}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
        centered
      >
        <Form form={form} layout="vertical" initialValues={{ active: true }}>
          <Form.Item
            name="name"
            label="Tên dịch vụ"
            rules={[{ required: true, message: 'Vui lòng nhập tên dịch vụ' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="price"
            label="Giá tiền"
            rules={[{ required: true, message: 'Vui lòng nhập giá tiền' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item
            name="description"
            label="Mô tả"
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item
            name="active"
            label="Trạng thái hoạt động"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </motion.div>
  );
};

export default AdminExtraServices;
