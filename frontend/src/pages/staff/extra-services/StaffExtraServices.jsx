import React, { useState, useEffect, useMemo } from 'react';
import { Button, Modal, Form, Input, InputNumber, Switch, message, Popconfirm, Tabs, Select, Pagination } from 'antd';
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
  EyeOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import api from '../../../services/api';
import bookingServiceUsageAPI from '../../../services/bookingServiceUsageAPI';
import '../../admin/AdminPages.css';

// ==========================================
// TAB 1: CẬP NHẬT DỊCH VỤ CHO KHÁCH HÀNG
// ==========================================
const ServiceUsageTab = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [serviceUsages, setServiceUsages] = useState([]);
  const [extraServices, setExtraServices] = useState([]);
  const [usageLoading, setUsageLoading] = useState(false);
  const [usageSubmitting, setUsageSubmitting] = useState(false);
  const [usageForm, setUsageForm] = useState({
    extraServiceId: '',
    unitPrice: '',
    quantity: 1,
    note: '',
  });

  const [editUsageModalVisible, setEditUsageModalVisible] = useState(false);
  const [editingUsage, setEditingUsage] = useState(null);
  const [editUsageForm] = Form.useForm();

  useEffect(() => {
    fetchActiveBookings();
    fetchExtraServices();
  }, []);

  const fetchActiveBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/bookings/getAllBookings');
      // Lọc ra các booking đang active (đã check-in, chưa check-out)
      const activeBookings = (res.result || []).filter(
        b => b.checkinStatus === true && b.checkoutStatus === false && b.status !== 'CANCELLED' && b.status !== 'COMPLETED'
      );
      setBookings(activeBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      message.error('Không thể tải danh sách booking');
    } finally {
      setLoading(false);
    }
  };

  const fetchExtraServices = async () => {
    try {
      const res = await api.get('/extra-services');
      setExtraServices(res || []);
    } catch (error) {
      console.error('Error fetching extra services:', error);
    }
  };

  const fetchServiceUsages = async (bookingId) => {
    try {
      setUsageLoading(true);
      const data = await bookingServiceUsageAPI.listByBooking(bookingId);
      setServiceUsages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching service usages:', error);
      setServiceUsages([]);
    } finally {
      setUsageLoading(false);
    }
  };

  const handleViewDetail = (booking) => {
    setSelectedBooking(booking);
    setIsModalVisible(true);
    fetchServiceUsages(booking.id);
  };

  const handleAddServiceUsage = async () => {
    if (!selectedBooking) return;

    const payload = {
      extraServiceId: usageForm.extraServiceId ? Number(usageForm.extraServiceId) : null,
      unitPrice: usageForm.unitPrice !== '' ? Number(usageForm.unitPrice) : null,
      quantity: usageForm.quantity ? Number(usageForm.quantity) : 1,
      note: usageForm.note || null,
    };

    if (!payload.extraServiceId) {
      message.warning('Vui lòng chọn dịch vụ');
      return;
    }

    try {
      setUsageSubmitting(true);
      await bookingServiceUsageAPI.add(selectedBooking.id, payload);
      await fetchServiceUsages(selectedBooking.id);
      setUsageForm({ extraServiceId: '', unitPrice: '', quantity: 1, note: '' });
      message.success('Đã thêm dịch vụ phát sinh');
    } catch (error) {
      console.error('Error adding service usage:', error);
      message.error('Thêm dịch vụ phát sinh thất bại');
    } finally {
      setUsageSubmitting(false);
    }
  };

  const handleUpdateServiceUsage = (usage) => {
    if (!selectedBooking) return;
    setEditingUsage(usage);
    editUsageForm.setFieldsValue({
      quantity: usage.quantity || 1,
      note: usage.note || ''
    });
    setEditUsageModalVisible(true);
  };

  const submitUpdateServiceUsage = async () => {
    if (!selectedBooking || !editingUsage) return;
    try {
      const values = await editUsageForm.validateFields();
      await bookingServiceUsageAPI.update(selectedBooking.id, editingUsage.id, {
        unitPrice: Number(editingUsage.unitPrice),
        quantity: Number(values.quantity),
        note: values.note,
      });
      await fetchServiceUsages(selectedBooking.id);
      message.success('Đã cập nhật dịch vụ');
      setEditUsageModalVisible(false);
    } catch (error) {
      if (error.errorFields) return;
      console.error('Error updating service usage:', error);
      message.error('Cập nhật dịch vụ thất bại');
    }
  };

  const handleDeleteServiceUsage = async (usageId) => {
    if (!selectedBooking) return;

    try {
      await bookingServiceUsageAPI.remove(selectedBooking.id, usageId);
      await fetchServiceUsages(selectedBooking.id);
      message.success('Đã xóa dịch vụ phát sinh');
    } catch (error) {
      console.error('Error deleting service usage:', error);
      message.error('Xóa dịch vụ phát sinh thất bại');
    }
  };

  const showDeleteUsageConfirm = (usageId) => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: 'Bạn có chắc chắn muốn xóa dịch vụ phát sinh này không?',
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      centered: true,
      onOk() {
        handleDeleteServiceUsage(usageId);
      },
    });
  };

  const formatPrice = (price) => {
    if (price == null) return '—';
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
  };

  const filteredBookings = bookings.filter((b) => {
    if (!searchTerm) return true;
    const kw = searchTerm.toLowerCase();
    return String(b.id).includes(kw) || (b.userName || '').toLowerCase().includes(kw) || (b.courtName || '').toLowerCase().includes(kw);
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const paginatedBookings = useMemo(() => {
    return filteredBookings.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredBookings, currentPage]);

  return (
    <div style={{ marginTop: 16 }}>
      <div className="admin-filter-bar">
        <div className="admin-filter-search">
          <SearchOutlined className="filter-search-icon" />
          <input
            type="text"
            placeholder="Tìm theo mã booking, khách hàng, sân..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={fetchActiveBookings}>Làm mới danh sách</Button>
      </div>

      <div className="admin-data-card">
        {loading ? (
          <div className="admin-loading"><div className="loading-spinner" /></div>
        ) : filteredBookings.length === 0 ? (
          <div style={{ padding: 30, textAlign: 'center', color: '#888' }}>
            Không có booking nào đang sử dụng sân (đã check-in, chưa check-out).
          </div>
        ) : (
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Khách hàng</th>
                <th>Sân</th>
                <th>Thời gian</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.map((b) => (
                <tr key={b.id}>
                  <td className="infra-id">BK-{b.id}</td>
                  <td style={{ fontWeight: 600 }}>{b.userName || '—'}</td>
                  <td>{b.courtName || '—'}</td>
                  <td>
                    {b.startTime ? new Date(b.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}
                    {' - '}
                    {b.endTime ? new Date(b.endTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}
                  </td>
                  <td>
                    <Button type="primary" icon={<EyeOutlined />} onClick={() => handleViewDetail(b)}>
                      Cập nhật dịch vụ
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && filteredBookings.length > 0 && (
        <div className="admin-table-footer" style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="admin-table-count">
            Hiển thị {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredBookings.length)} trong {filteredBookings.length} booking
          </div>
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredBookings.length}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
          />
        </div>
      )}

      <Modal
        title={`Cập nhật dịch vụ - Booking #BK-${selectedBooking?.id}`}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
        centered
      >
        {selectedBooking && (
          <div className="staff-modal-body" style={{ padding: '10px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
              <div>
                <label className="staff-form-label" style={{ fontSize: 13, color: '#666' }}>Khách hàng:</label>
                <div style={{ fontWeight: 600 }}>{selectedBooking.userName || '—'}</div>
              </div>
              <div>
                <label className="staff-form-label" style={{ fontSize: 13, color: '#666' }}>Sân:</label>
                <div style={{ fontWeight: 600 }}>{selectedBooking.courtName || '—'}</div>
              </div>
            </div>

            <label className="staff-form-label" style={{ fontSize: 14, fontWeight: 600 }}>Thêm dịch vụ phát sinh</label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 2fr auto',
              gap: 8,
              marginBottom: 10,
              alignItems: 'center',
            }}>
              <Select
                showSearch
                placeholder="Chọn dịch vụ"
                optionFilterProp="children"
                value={usageForm.extraServiceId || undefined}
                onChange={(value) => {
                  const selectedId = value;
                  const selected = extraServices.find((svc) => String(svc.id) === String(selectedId));
                  setUsageForm((prev) => ({
                    ...prev,
                    extraServiceId: selectedId,
                    unitPrice: selected?.price != null ? String(selected.price) : prev.unitPrice,
                  }));
                }}
                style={{ width: '100%', height: 38 }}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={extraServices.map((svc) => ({
                  value: svc.id,
                  label: svc.name,
                }))}
              />

              <input
                type="number"
                min="0"
                placeholder="Đơn giá"
                value={usageForm.unitPrice}
                onChange={(e) => setUsageForm((prev) => ({ ...prev, unitPrice: e.target.value }))}
                className="admin-form-input"
                style={{ padding: '8px', borderRadius: 4 }}
              />

              <input
                type="number"
                min="1"
                placeholder="SL"
                value={usageForm.quantity}
                onChange={(e) => setUsageForm((prev) => ({ ...prev, quantity: e.target.value }))}
                className="admin-form-input"
                style={{ padding: '8px', borderRadius: 4 }}
              />

              <input
                placeholder="Ghi chú"
                value={usageForm.note}
                onChange={(e) => setUsageForm((prev) => ({ ...prev, note: e.target.value }))}
                className="admin-form-input"
                style={{ padding: '8px', borderRadius: 4 }}
              />

              <Button
                type="primary"
                disabled={usageSubmitting}
                onClick={handleAddServiceUsage}
              >
                {usageSubmitting ? 'Đang thêm...' : 'Thêm'}
              </Button>
            </div>

            {usageLoading ? (
              <div>Đang tải dịch vụ phát sinh...</div>
            ) : serviceUsages.length === 0 ? (
              <div style={{ padding: 10, color: '#888' }}>Chưa có dịch vụ phát sinh nào.</div>
            ) : (
              <table className="admin-data-table" style={{ marginTop: 10 }}>
                <thead>
                  <tr>
                    <th>Dịch vụ</th>
                    <th>Đơn giá</th>
                    <th>Số lượng</th>
                    <th>Thành tiền</th>
                    <th>Ghi chú</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {serviceUsages.map((usage) => (
                    <tr key={usage.id}>
                      <td>{usage.serviceName || '—'}</td>
                      <td>{formatPrice(usage.unitPrice)}</td>
                      <td>{usage.quantity || 0}</td>
                      <td style={{ fontWeight: 600 }}>{formatPrice(usage.lineTotal)}</td>
                      <td>{usage.note || '—'}</td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button className="table-action-btn" title="Chỉnh sửa" onClick={() => handleUpdateServiceUsage(usage)}>
                            <EditOutlined />
                          </button>
                          <button className="table-action-btn danger" title="Xóa" onClick={() => showDeleteUsageConfirm(usage.id)}>
                            <DeleteOutlined />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            
            <div style={{ marginTop: 20, textAlign: 'right', fontWeight: 600, fontSize: 16 }}>
              Tổng tiền dịch vụ: {formatPrice(serviceUsages.reduce((sum, item) => sum + (Number(item.lineTotal) || 0), 0))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title="Cập nhật dịch vụ phát sinh"
        visible={editUsageModalVisible}
        onOk={submitUpdateServiceUsage}
        onCancel={() => setEditUsageModalVisible(false)}
        okText="Cập nhật"
        cancelText="Hủy"
        destroyOnClose
        centered
      >
        <Form form={editUsageForm} layout="vertical">
          <Form.Item
            name="quantity"
            label={<span style={{ color: 'var(--infra-on-surface-variant)' }}>Số lượng</span>}
            rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
          >
            <InputNumber className="admin-form-input" style={{ width: '100%', padding: '0 11px' }} min={1} />
          </Form.Item>
          <Form.Item 
            name="note" 
            label={<span style={{ color: 'var(--infra-on-surface-variant)' }}>Ghi chú</span>}
          >
            <Input.TextArea className="admin-form-textarea" rows={3} style={{ padding: '11px 14px' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};


// ==========================================
// TAB 2: QUẢN LÝ DANH MỤC DỊCH VỤ
// ==========================================
const CategoryTab = () => {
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
    <div>
      <div className="admin-page-header-right" style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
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
    </div>
  );
};

// ==========================================
// MAIN COMPONENT (STAFF)
// ==========================================
const StaffExtraServices = () => {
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
            Quản lý Dịch vụ
          </h2>
          <p>Quản lý các dịch vụ đi kèm và cập nhật dịch vụ cho khách đang sử dụng sân</p>
        </div>
      </div>

      <Tabs defaultActiveKey="1" className="custom-tabs">
        <Tabs.TabPane tab="Cập nhật dịch vụ Booking" key="1">
          <ServiceUsageTab />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Theo dõi danh mục dịch vụ" key="2">
          <CategoryTab />
        </Tabs.TabPane>
      </Tabs>
    </motion.div>
  );
};

export default StaffExtraServices;
