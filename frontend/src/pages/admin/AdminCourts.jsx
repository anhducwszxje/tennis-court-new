import React, { useState, useEffect } from 'react';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { message, Modal } from 'antd';
import { motion } from 'framer-motion';
import api from '../../services/api';
import './AdminPages.css';

/**
 * AdminCourts - Trang quản lý sân tennis.
 * CRUD đầy đủ: Xem danh sách, thêm mới, sửa, xóa sân.
 */
const SURFACE_LABELS = {
  HARD: 'Mặt cứng',
  CLAY: 'Đất sét',
  GRASS: 'Cỏ tự nhiên',
  SYNTHETIC: 'Cỏ nhân tạo',
};

const AdminCourts = () => {
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [surfaceFilter, setSurfaceFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingCourt, setEditingCourt] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    surfaceType: 'HARD',
    pricePerHour: '',
    description: '',
    status: 'ACTIVE',
  });
  const [submitting, setSubmitting] = useState(false);

  // ==================== FETCH COURTS ====================
  useEffect(() => {
    fetchCourts();
  }, []);

  const fetchCourts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/courts');
      if (response.code === 0) {
        setCourts(response.result || []);
      }
    } catch (error) {
      console.error('Error fetching courts:', error);
    } finally {
      setLoading(false);
    }
  };

  // ==================== OPEN MODAL ====================
  const openAddModal = () => {
    setEditingCourt(null);
    setFormData({
      name: '',
      location: '',
      surfaceType: 'HARD',
      pricePerHour: '',
      description: '',
      status: 'ACTIVE',
    });
    setShowModal(true);
  };

  const openEditModal = (court) => {
    setEditingCourt(court);
    setFormData({
      name: court.name || '',
      location: court.location || '',
      surfaceType: court.surfaceType || 'HARD',
      pricePerHour: court.pricePerHour || '',
      description: court.description || '',
      status: court.status || 'ACTIVE',
    });
    setShowModal(true);
  };

  // ==================== SUBMIT FORM ====================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.pricePerHour) {
      message.warning('Vui lòng điền tên sân và giá');
      return;
    }

    try {
      setSubmitting(true);

      const courtFormData = new FormData();
      courtFormData.append('name', formData.name);
      courtFormData.append('location', formData.location);
      courtFormData.append('surfaceType', formData.surfaceType);
      courtFormData.append('pricePerHour', formData.pricePerHour);
      courtFormData.append('description', formData.description);
      courtFormData.append('status', formData.status);

      if (editingCourt) {
        await api.put(`/courts/${editingCourt.courtId || editingCourt.id}`, courtFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        message.success('Cập nhật sân thành công!');
      } else {
        await api.post('/courts', courtFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        message.success('Thêm sân mới thành công!');
      }

      setShowModal(false);
      fetchCourts();
    } catch (error) {
      console.error('Error saving court:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // ==================== DELETE COURT ====================
  const handleDelete = (courtId, courtName) => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc muốn xóa sân "${courtName}"? Hành động này không thể hoàn tác.`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.delete(`/courts/${courtId}`);
          message.success(`Đã xóa sân ${courtName}`);
          fetchCourts();
        } catch (error) {
          console.error('Error deleting court:', error);
        }
      },
    });
  };

  // ==================== FILTERING & PAGINATION ====================
  const filteredCourts = courts.filter((court) => {
    const matchSearch =
      !searchTerm ||
      (court.name && court.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (court.location && court.location.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchSurface = surfaceFilter === 'ALL' || court.surfaceType === surfaceFilter;

    return matchSearch && matchSurface;
  });

  const totalPages = Math.ceil(filteredCourts.length / pageSize);
  const paginatedCourts = filteredCourts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, surfaceFilter]);

  // Format price
  const formatPrice = (price) => {
    if (!price) return '—';
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
  };

  // Status display
  const getStatusClass = (status) => {
    if (status === 'ACTIVE') return 'confirmed';
    if (status === 'MAINTENANCE') return 'pending';
    return 'cancelled';
  };

  const getStatusLabel = (status) => {
    if (status === 'ACTIVE') return 'Hoạt động';
    if (status === 'MAINTENANCE') return 'Bảo trì';
    return 'Ngừng hoạt động';
  };

  // ==================== RENDER ====================
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Page Header */}
      <div className="admin-page-header">
        <div className="admin-page-header-left">
          <h2>Quản lý sân Tennis</h2>
          <p>Thêm, sửa, xóa và quản lý trạng thái các sân tennis ({filteredCourts.length} sân)</p>
        </div>
        <div className="admin-page-header-right">
          <button className="admin-add-btn" onClick={openAddModal}>
            <PlusOutlined /> Thêm sân mới
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="admin-filter-bar">
        <div className="admin-filter-search">
          <SearchOutlined className="filter-search-icon" />
          <input
            type="text"
            placeholder="Tìm theo tên sân, vị trí..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="admin-filter-select"
          value={surfaceFilter}
          onChange={(e) => setSurfaceFilter(e.target.value)}
        >
          <option value="ALL">Tất cả mặt sân</option>
          <option value="HARD">Mặt cứng</option>
          <option value="CLAY">Đất sét</option>
          <option value="GRASS">Cỏ tự nhiên</option>
          <option value="SYNTHETIC">Cỏ nhân tạo</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="admin-data-card">
        {loading ? (
          <div className="admin-loading">
            <div className="loading-spinner" />
          </div>
        ) : paginatedCourts.length === 0 ? (
          <div className="admin-empty-state">
            <div className="empty-icon"><EnvironmentOutlined /></div>
            <h4>Không tìm thấy sân</h4>
            <p>Thử thay đổi bộ lọc hoặc thêm sân mới</p>
          </div>
        ) : (
          <>
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên sân</th>
                  <th>Vị trí</th>
                  <th>Mặt sân</th>
                  <th>Giá/giờ</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: 'right' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCourts.map((court, index) => (
                  <tr key={court.courtId || court.id || index}>
                    <td style={{ fontWeight: 600, color: '#888' }}>#{court.courtId || court.id}</td>
                    <td style={{ fontWeight: 600, color: '#fff' }}>{court.name}</td>
                    <td style={{ color: '#999' }}>{court.location || '—'}</td>
                    <td>
                      <span className="role-tag user">
                        {SURFACE_LABELS[court.surfaceType] || court.surfaceType}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: '#c9f31d' }}>
                      {formatPrice(court.pricePerHour)}
                    </td>
                    <td>
                      <span className={`status-tag ${getStatusClass(court.status)}`}>
                        <span className="status-dot" />
                        {getStatusLabel(court.status)}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          className="table-action-btn"
                          title="Sửa"
                          onClick={() => openEditModal(court)}
                        >
                          <EditOutlined />
                        </button>
                        <button
                          className="table-action-btn danger"
                          title="Xóa"
                          onClick={() => handleDelete(court.courtId || court.id, court.name)}
                        >
                          <DeleteOutlined />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="admin-table-footer">
              <div className="admin-table-count">
                Hiển thị {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredCourts.length)} trong {filteredCourts.length}
              </div>
              <div className="admin-pagination">
                <button className="admin-page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                  <LeftOutlined />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                  <button key={page} className={`admin-page-btn ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)}>
                    {page}
                  </button>
                ))}
                <button className="admin-page-btn" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage((p) => p + 1)}>
                  <RightOutlined />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingCourt ? 'Chỉnh sửa sân' : 'Thêm sân mới'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label">Tên sân *</label>
                  <input
                    className="admin-form-input"
                    type="text"
                    placeholder="Ví dụ: Sân A1"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Vị trí</label>
                  <input
                    className="admin-form-input"
                    type="text"
                    placeholder="Ví dụ: Tầng 1 - Khu A"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Loại mặt sân</label>
                    <select
                      className="admin-form-select"
                      value={formData.surfaceType}
                      onChange={(e) => setFormData({ ...formData, surfaceType: e.target.value })}
                    >
                      <option value="HARD">Mặt cứng</option>
                      <option value="CLAY">Đất sét</option>
                      <option value="GRASS">Cỏ tự nhiên</option>
                      <option value="SYNTHETIC">Cỏ nhân tạo</option>
                    </select>
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Giá mỗi giờ (VNĐ) *</label>
                    <input
                      className="admin-form-input"
                      type="number"
                      placeholder="200000"
                      value={formData.pricePerHour}
                      onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Trạng thái</label>
                  <select
                    className="admin-form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="ACTIVE">Hoạt động</option>
                    <option value="MAINTENANCE">Bảo trì</option>
                    <option value="INACTIVE">Ngừng hoạt động</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Mô tả</label>
                  <textarea
                    className="admin-form-textarea"
                    placeholder="Mô tả thêm về sân..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setShowModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
                  {submitting ? 'Đang lưu...' : editingCourt ? 'Cập nhật' : 'Thêm sân'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminCourts;
