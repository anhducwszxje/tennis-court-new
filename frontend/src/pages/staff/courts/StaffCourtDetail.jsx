import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import courtAPI from '../../../services/courtAPI';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';
import './StaffCourts.css';
import {
  EditOutlined,
  ArrowLeftOutlined,
  PictureOutlined
} from '@ant-design/icons';

const StaffCourtDetail = () => {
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

  const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';
  const getFullImageUrl = (url) => {
    if (!url) return '/placeholder-court.jpg';
    if (url.startsWith('http')) return url;
    const cleanPath = url.startsWith('/') ? url.substring(1) : url;
    return `${BASE_URL.replace(/\/$/, '')}/${cleanPath}`;
  };

  if (loading) return <div className="infra-loading">Đang tải...</div>;
  if (!court) return <div className="infra-error">Không tìm thấy sân</div>;

  const images = court.images || [];
  const imageCount = images.length;

  // Determine gallery CSS class based on number of images
  const getGalleryClass = () => {
    if (imageCount === 0) return '';
    if (imageCount === 1) return 'gallery-1';
    if (imageCount === 2) return 'gallery-2';
    if (imageCount === 3) return 'gallery-3';
    return 'gallery-many';
  };

  // Render gallery based on image count
  const renderGallery = () => {
    if (imageCount === 0) {
      return (
        <div className="infra-gallery">
          <div className="infra-gallery-empty">
            <PictureOutlined className="infra-gallery-empty-icon" />
            <p>Sân chưa có hình ảnh</p>
          </div>
        </div>
      );
    }

    // Show up to 4 images max in the gallery
    const displayImages = images.slice(0, Math.min(imageCount, 4));

    return (
      <section className={`infra-gallery ${getGalleryClass()}`}>
        {displayImages.map((img, idx) => (
          <img
            key={img.id || idx}
            src={getFullImageUrl(img.url)}
            alt={`${court.name} - Ảnh ${idx + 1}`}
            onError={(e) => e.target.src = '/placeholder-court.jpg'}
          />
        ))}
      </section>
    );
  };

  return (
    <div className="premium-container">
      <div className="infra-header">
        <div>
          <nav className="infra-breadcrumb">
            <span>Admin</span>
            <span>/</span>
            <span>Sân</span>
            <span>/</span>
            <span className="active">Chi tiết</span>
          </nav>
          <h2 className="infra-title">{court.name}</h2>
        </div>
        <button onClick={() => navigate(`/staff/courts/update/${court.id}`)} className="infra-btn-primary">
          <EditOutlined /> Chỉnh sửa sân
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        {/* Responsive Image Gallery */}
        {renderGallery()}

        <div className="infra-form-grid">
          <div style={{ gridColumn: 'span 8' }}>
            <div className="infra-section">
              <h3 className="infra-section-title">
                📋 Thông tin sân
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem' }}>
                <div>
                  <p className="infra-label">Loại mặt sân</p>
                  <p style={{ fontSize: '1.125rem', fontWeight: '700' }}>{SURFACE_TYPE_LABELS[court.surfaceType] || court.surfaceType}</p>
                </div>
                <div>
                  <p className="infra-label">Giá thuê / giờ</p>
                  <p style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--infra-primary-dim)' }}>{court.pricePerHour?.toLocaleString('vi-VN')}đ<span style={{ fontSize: '12px', opacity: 0.5, marginLeft: '4px', fontWeight: '500' }}>/giờ</span></p>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <p className="infra-label">Địa chỉ</p>
                  <p style={{ fontSize: '0.95rem', fontWeight: '600' }}>{court.address || 'Chưa cập nhật'}</p>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <p className="infra-label">Mô tả</p>
                  <p style={{ color: 'var(--infra-on-surface-variant)', lineHeight: '1.7', fontSize: '14px' }}>{court.description || 'Chưa có mô tả.'}</p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="infra-section" style={{ borderColor: 'var(--infra-primary-dim)' }}>
              <h3 className="infra-section-title" style={{ color: 'var(--infra-primary-dim)' }}>Trạng thái sân</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', backgroundColor: 'var(--infra-surface-container-high)', borderRadius: '10px', marginBottom: '1.5rem', border: '1px solid var(--infra-outline-variant)' }}>
                <span className={`infra-status-dot ${court.isActive ? 'active' : 'maintenance'}`} style={{ width: '10px', height: '10px' }}></span>
                <span style={{ fontSize: '13px', fontWeight: '700' }}>{court.isActive ? 'Đang hoạt động' : 'Đang bảo trì'}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--infra-outline-variant)', paddingBottom: '0.75rem' }}>
                  <span className="infra-label" style={{ marginBottom: 0 }}>Mã sân</span>
                  <span className="infra-id" style={{ fontSize: '10px' }}>#{court.id}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--infra-outline-variant)', paddingBottom: '0.75rem' }}>
                  <span className="infra-label" style={{ marginBottom: 0 }}>Số ảnh</span>
                  <span style={{ fontSize: '10px', fontWeight: '900' }}>{imageCount} ảnh</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="infra-label" style={{ marginBottom: 0 }}>Hiển thị</span>
                  <span style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: 'var(--infra-secondary)' }}>Công khai</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'auto' }}>
              <button onClick={() => navigate('/staff/courts')} className="infra-btn-outline" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '1rem' }}>
                <ArrowLeftOutlined /> Quay lại danh sách
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffCourtDetail;
