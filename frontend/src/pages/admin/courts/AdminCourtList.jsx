import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import courtAPI from '../../../services/courtAPI';
import DeleteCourtModal from './DeleteCourtModal';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';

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
    <div>
      {/* Page header */}
      <div className="admin-page-header">
        <div>
          <h1>Court Inventory</h1>
          <p>Quản lý toàn bộ sân tennis, theo dõi trạng thái và bảo trì hệ thống.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-outline-admin" onClick={() => navigate('/')} style={{ borderColor: 'var(--admin-accent)' }}>
            <HomeOutlined /> Về trang chủ
          </button>
          <Link to="/admin/courts/create" className="btn-primary-admin">
            <PlusOutlined /> Thêm sân mới
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="admin-stats-row">
        <div className="admin-stat-box">
          <div className="stat-label">Tổng số sân</div>
          <div className="stat-value">{String(stats.total).padStart(2, '0')}</div>
          <span className="stat-badge up">+{stats.total} sân</span>
        </div>
        <div className="admin-stat-box">
          <div className="stat-label">Đang hoạt động</div>
          <div className="stat-value accent">{String(stats.active).padStart(2, '0')}</div>
        </div>
        <div className="admin-stat-box">
          <div className="stat-label">Bảo trì</div>
          <div className="stat-value">{String(stats.maintenance).padStart(2, '0')}</div>
          {stats.maintenance > 0 && <span className="stat-badge warning">⚠ Đang bảo trì</span>}
        </div>
      </div>

      {/* Table */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h3>Active Infrastructure</h3>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên sân</th>
                <th>Loại mặt sân</th>
                <th>Giá / giờ</th>
                <th>Trạng thái</th>
                <th>Bảo trì</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : courts.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                    Chưa có sân nào
                  </td>
                </tr>
              ) : (
                courts.map((court) => (
                  <tr key={court.id}>
                    <td>
                      <span style={{ color: 'var(--admin-accent)', fontWeight: 600 }}>#{court.id}</span>
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--admin-text)' }}>{court.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)', marginTop: '2px' }}>
                          {court.address || '—'}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="surface-chip">
                        {SURFACE_TYPE_LABELS[court.surfaceType] || court.surfaceType}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: 'var(--admin-accent)', fontWeight: 700 }}>
                        {court.pricePerHour?.toLocaleString('vi-VN')}đ
                      </span>
                    </td>
                    <td>
                      {court.isActive ? (
                        <span className="status-badge active">
                          <span className="status-dot" /> Active
                        </span>
                      ) : (
                        <span className="status-badge maintenance">
                          <span className="status-dot" /> Bảo trì
                        </span>
                      )}
                    </td>
                    <td>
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
                      <div className="action-btns">
                        <button
                          className="action-btn view"
                          title="Xem chi tiết"
                          onClick={() => navigate(`/admin/courts/details/${court.id}`)}
                        >
                          <EyeOutlined />
                        </button>
                        <button
                          className="action-btn edit"
                          title="Sửa"
                          onClick={() => navigate(`/admin/courts/update/${court.id}`)}
                        >
                          <EditOutlined />
                        </button>
                        <button
                          className="action-btn danger"
                          title="Xóa"
                          onClick={() => setDeleteModal({ open: true, court })}
                        >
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
        <div className="admin-pagination">
          <span className="page-info">
            Hiển thị {courts.length} / {stats.total} sân
          </span>
        </div>
      </div>

      {/* Delete modal */}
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
