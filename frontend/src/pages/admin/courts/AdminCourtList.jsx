import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import {
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import courtAPI from '../../../services/courtAPI';
import DeleteCourtModal from './DeleteCourtModal';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';
import './AdminCourts.css';

const AdminCourtList = () => {
  const navigate = useNavigate();
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, maintenance: 0 });
  const [deleteModal, setDeleteModal] = useState({ open: false, court: null });

  const fetchCourts = async () => {
    setLoading(true);
    try {
      const res = await courtAPI.getAllAdmin();
      setCourts(res?.result || []);
    } catch (err) {
      console.error('Failed to fetch courts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await courtAPI.getStats();
      setStats(res?.result || { total: 0, active: 0, maintenance: 0 });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  useEffect(() => {
    fetchCourts();
    fetchStats();
  }, []);

  const handleToggle = async (courtId) => {
    try {
      const res = await courtAPI.toggleActive(courtId);
      const court = res?.result;
      message.success(
        court?.isActive ? 'Sân đã được kích hoạt lại' : 'Sân đã chuyển sang bảo trì'
      );
      fetchCourts();
      fetchStats();
    } catch (err) {
      message.error('Thao tác thất bại');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.court) return;
    try {
      await courtAPI.delete(deleteModal.court.id);
      message.success('Đã xóa sân thành công');
      setDeleteModal({ open: false, court: null });
      fetchCourts();
      fetchStats();
    } catch (err) {
      message.error('Xóa sân thất bại');
    }
  };

  return (
    <div className="premium-container">
      {/* Header */}
      <div className="infra-header">
        <div className="infra-header-info">
          <h1 className="infra-title">Quản lý <span>sân</span></h1>
          <p className="infra-subtitle">
            Quản lý toàn bộ sân tennis, theo dõi trạng thái và bảo trì hệ thống.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/" className="infra-btn-outline">
            <HomeOutlined /> Về trang chủ
          </Link>
          <Link to="/admin/courts/create" className="infra-btn-primary">
            <PlusOutlined /> Thêm sân mới
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="infra-stats-grid">
        <div className="infra-stat-card">
          <p className="infra-stat-label">Tổng số sân</p>
          <div className="infra-stat-value">
            {String(stats.total).padStart(2, '0')}
            <span className="infra-stat-badge">+{stats.total} sân</span>
          </div>
        </div>
        <div className="infra-stat-card">
          <p className="infra-stat-label">Đang hoạt động</p>
          <div className="infra-stat-value" style={{ color: '#16a34a' }}>
            {String(stats.active).padStart(2, '0')}
          </div>
        </div>
        <div className="infra-stat-card">
          <p className="infra-stat-label">Bảo trì</p>
          <div className="infra-stat-value" style={{ color: 'var(--infra-error)' }}>
            {String(stats.maintenance).padStart(2, '0')}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="infra-card">
        <div className="infra-card-header">
          <h3 className="infra-card-title">Danh sách sân</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="infra-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên sân</th>
                <th>Loại mặt sân</th>
                <th>Giá / giờ</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'center' }}>Bảo trì</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--infra-on-surface-variant)' }}>Đang tải dữ liệu...</td></tr>
              ) : courts.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--infra-on-surface-variant)' }}>Chưa có sân nào</td></tr>
              ) : (
                courts.map((court) => (
                  <tr key={court.id}>
                    <td><span className="infra-id">#{court.id}</span></td>
                    <td>
                      <div>
                        <p className="infra-name">{court.name}</p>
                        <p className="infra-address">{court.address || '—'}</p>
                      </div>
                    </td>
                    <td>
                      <span className="infra-surface-badge">
                        {SURFACE_TYPE_LABELS[court.surfaceType] || court.surfaceType}
                      </span>
                    </td>
                    <td>
                      <span className="infra-price">
                        {court.pricePerHour?.toLocaleString('vi-VN')}đ
                      </span>
                    </td>
                    <td>
                      <div className="infra-status-wrap">
                        <span className={`infra-status-dot ${court.isActive ? 'active' : 'maintenance'}`}></span>
                        <span className="infra-status-text">{court.isActive ? 'Hoạt động' : 'Bảo trì'}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={court.isActive}
                          onChange={() => handleToggle(court.id)}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td>
                      <div className="infra-actions">
                        <button onClick={() => navigate(`/admin/courts/details/${court.id}`)} className="infra-action-btn" title="Xem chi tiết">
                          <EyeOutlined />
                        </button>
                        <button onClick={() => navigate(`/admin/courts/update/${court.id}`)} className="infra-action-btn" title="Chỉnh sửa">
                          <EditOutlined />
                        </button>
                        <button onClick={() => setDeleteModal({ open: true, court })} className="infra-action-btn danger" title="Xóa sân">
                          <DeleteOutlined />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '1.25rem 2rem', borderTop: '1px solid var(--infra-outline-variant)' }}>
          <p style={{ fontSize: '10px', fontWeight: '800', color: 'var(--infra-on-surface-variant)', letterSpacing: '0.2em', textTransform: 'uppercase', margin: 0 }}>
            Hiển thị {courts.length} / {stats.total} sân
          </p>
        </div>
      </div>

      {/* Delete Modal Popup */}
      {deleteModal.open && (
        <DeleteCourtModal
          court={deleteModal.court}
          onConfirm={handleDelete}
          onCancel={() => setDeleteModal({ open: false, court: null })}
        />
      )}
    </div>
  );
};

export default AdminCourtList;