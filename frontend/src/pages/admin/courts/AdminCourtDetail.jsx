import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons';
import courtAPI from '../../../services/courtAPI';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';

const AdminCourtDetail = () => {
  const { courtId } = useParams();
  const navigate = useNavigate();
  const [court, setCourt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourt = async () => {
      try {
        const res = await courtAPI.getById(courtId);
        setCourt(res?.result);
      } catch (err) {
        console.error('Failed to fetch court:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourt();
  }, [courtId]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: '#666' }}>
        Đang tải thông tin sân...
      </div>
    );
  }

  if (!court) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: '#ff4d4f' }}>
        Không tìm thấy sân
      </div>
    );
  }

  const mainImage = court.images?.[0]?.url;
  const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';

  return (
    <div>
      {/* Page header */}
      <div className="admin-page-header">
        <div>
          <h1>{court.name}</h1>
          <p style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {court.isActive ? (
              <span className="status-badge active"><span className="status-dot" /> Hoạt động</span>
            ) : (
              <span className="status-badge maintenance"><span className="status-dot" /> Bảo trì</span>
            )}
          </p>
        </div>
        <button
          className="btn-outline-admin"
          onClick={() => navigate(`/admin/courts/update/${court.id}`)}
        >
          <EditOutlined /> Chỉnh sửa
        </button>
      </div>

      {/* Hero image */}
      {court.images && court.images.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <img
            src={`${BASE_URL}/${mainImage}`}
            alt={court.name}
            className="detail-hero-image"
            onError={(e) => { e.target.src = '/placeholder-court.jpg'; }}
          />
          {court.images.length > 1 && (
            <div className="image-preview-grid" style={{ marginTop: '12px' }}>
              {court.images.slice(1).map((img, idx) => (
                <div key={idx} className="image-preview-item">
                  <img
                    src={`${BASE_URL}/${img.url}`}
                    alt={`Court ${idx + 2}`}
                    onError={(e) => { e.target.src = '/placeholder-court.jpg'; }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Detail fields */}
      <div className="admin-card" style={{ marginBottom: '20px' }}>
        <div className="admin-card-header">
          <h3>Thông tin sân</h3>
        </div>
        <div className="admin-card-body">
          <div className="detail-grid">
            <div className="detail-field">
              <div className="field-label">ID</div>
              <div className="field-value">#{court.id}</div>
            </div>
            <div className="detail-field">
              <div className="field-label">Tên sân</div>
              <div className="field-value">{court.name}</div>
            </div>
            <div className="detail-field">
              <div className="field-label">Loại mặt sân</div>
              <div className="field-value">
                {SURFACE_TYPE_LABELS[court.surfaceType] || court.surfaceType}
              </div>
            </div>
            <div className="detail-field">
              <div className="field-label">Giá / giờ</div>
              <div className="field-value price">
                {court.pricePerHour?.toLocaleString('vi-VN')}đ
              </div>
            </div>
            <div className="detail-field" style={{ gridColumn: '1 / -1' }}>
              <div className="field-label">Địa chỉ</div>
              <div className="field-value">{court.address || '—'}</div>
            </div>
            <div className="detail-field" style={{ gridColumn: '1 / -1' }}>
              <div className="field-label">Mô tả</div>
              <div className="field-value" style={{ fontSize: '14px', lineHeight: '1.6', color: '#aaa' }}>
                {court.description || '—'}
              </div>
            </div>
            <div className="detail-field">
              <div className="field-label">Trạng thái</div>
              <div className="field-value">
                {court.isActive ? (
                  <span className="status-badge active"><span className="status-dot" /> Active</span>
                ) : (
                  <span className="status-badge maintenance"><span className="status-dot" /> Bảo trì</span>
                )}
              </div>
            </div>
            <div className="detail-field">
              <div className="field-label">Đã xóa</div>
              <div className="field-value">
                {court.isDeleted ? (
                  <span className="status-badge deleted"><span className="status-dot" /> Đã xóa</span>
                ) : (
                  <span style={{ color: '#52c41a' }}>Không</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <button className="btn-back" onClick={() => navigate('/admin/courts')}>
        <ArrowLeftOutlined /> Quay lại danh sách
      </button>
    </div>
  );
};

export default AdminCourtDetail;
