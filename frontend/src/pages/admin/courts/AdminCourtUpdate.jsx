import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import courtAPI from '../../../services/courtAPI';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';
import './AdminCourts.css';
import {
  CloudUploadOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  CheckOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';

const AdminCourtUpdate = () => {
  const { courtId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    pricePerHour: '',
    surfaceType: 'HARD',
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);

  useEffect(() => {
    const fetchCourt = async () => {
      try {
        const res = await courtAPI.getById(courtId);
        const court = res?.result;
        setForm({
          name: court.name || '',
          description: court.description || '',
          address: court.address || '',
          pricePerHour: court.pricePerHour || '',
          surfaceType: court.surfaceType || 'HARD',
        });
        setExistingImages(court.images || []);
      } catch (err) {
        message.error('Không tìm thấy sân');
      } finally {
        setLoading(false);
      }
    };
    fetchCourt();
  }, [courtId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setNewFiles((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => setNewPreviews((prev) => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (index) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  /* Gọi API deleteImage của BE để xóa ảnh cũ */
  const removeExistingImage = async (imageId) => {
    try {
      await courtAPI.deleteImage(imageId);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
      message.success('Đã xóa ảnh thành công');
    } catch (err) {
      message.error('Không thể xóa ảnh');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('address', form.address);
      formData.append('pricePerHour', form.pricePerHour);
      formData.append('surfaceType', form.surfaceType);
      newFiles.forEach((file) => formData.append('images', file));

      await courtAPI.update(courtId, formData);
      message.success('Cập nhật sân thành công!');
      navigate('/admin/courts');
    } catch (err) {
      message.error('Cập nhật thất bại');
    } finally {
      setSaving(false);
    }
  };

  const BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';
  const getFullImageUrl = (url) => {
    if (!url) return '/placeholder-court.jpg';
    if (url.startsWith('http')) return url;
    const cleanPath = url.startsWith('/') ? url.substring(1) : url;
    return `${BASE_URL.replace(/\/$/, '')}/${cleanPath}`;
  };

  if (loading) return <div className="infra-loading">Đang tải...</div>;

  return (
    <div className="premium-container">
      <div className="infra-header">
        <div>
          <nav className="infra-breadcrumb">
            <span>Admin</span>
            <span>/</span>
            <span>Sân</span>
            <span>/</span>
            <span className="active">Cập nhật</span>
          </nav>
          <h2 className="infra-title">{form.name || 'Cập nhật sân'}</h2>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/admin/courts')} className="infra-btn-outline">
            Hủy bỏ
          </button>
          <button onClick={handleSubmit} disabled={saving} className="infra-btn-primary">
            <CheckOutlined /> {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>

      <div className="infra-form-grid">
        <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="infra-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 className="infra-section-title">
                📷 Hình ảnh hiện tại
              </h3>
              <button type="button" onClick={() => fileInputRef.current?.click()} style={{ background: 'none', border: 'none', color: 'var(--infra-primary-dim)', fontSize: '10px', fontWeight: '900', letterSpacing: '0.15em', cursor: 'pointer', textTransform: 'uppercase' }}>
                Thêm ảnh mới
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleImageSelect} />
            </div>
            
            <div className="infra-image-grid">
              {existingImages.map((img) => (
                <div key={img.id} className="infra-image-item">
                  <img src={getFullImageUrl(img.url)} alt="Ảnh sân" />
                  <div className="infra-image-overlay">
                    <button type="button" onClick={() => removeExistingImage(img.id)} className="infra-image-btn delete-img-btn" title="Xóa ảnh này">
                      <DeleteOutlined />
                    </button>
                  </div>
                </div>
              ))}
              {newPreviews.map((src, idx) => (
                <div key={`new-${idx}`} className="infra-image-item" style={{ borderColor: 'var(--infra-primary-dim)', borderWidth: '2px' }}>
                  <img src={src} alt="Ảnh mới" />
                  <div className="infra-image-overlay">
                    <button type="button" onClick={() => removeNewImage(idx)} className="infra-image-btn delete-img-btn" title="Xóa ảnh mới">
                      <DeleteOutlined />
                    </button>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => fileInputRef.current?.click()} className="infra-upload-btn">
                <CloudUploadOutlined style={{ fontSize: '2rem', color: 'var(--infra-on-surface-variant)' }} />
                <span style={{ fontSize: '8px', fontWeight: '800', textTransform: 'uppercase', color: 'var(--infra-on-surface-variant)', letterSpacing: '0.1em' }}>Chọn ảnh</span>
              </button>
            </div>

            {existingImages.length > 0 && (
              <p style={{ marginTop: '1rem', fontSize: '11px', color: 'var(--infra-on-surface-variant)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ExclamationCircleOutlined /> Lưu ý: Xóa ảnh cũ sẽ xóa vĩnh viễn khỏi hệ thống.
              </p>
            )}
          </section>

          <div className="infra-section">
            <div className="infra-input-group">
              <label className="infra-label">Tên sân</label>
              <input name="name" value={form.name} onChange={handleChange} className="infra-input" />
            </div>
            <div className="infra-input-group">
              <label className="infra-label">Mô tả chi tiết</label>
              <textarea name="description" value={form.description} onChange={handleChange} className="infra-textarea" rows="6"></textarea>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem' }}>
              <div className="infra-input-group">
                <label className="infra-label">Loại mặt sân</label>
                <select name="surfaceType" value={form.surfaceType} onChange={handleChange} className="infra-input" style={{ appearance: 'auto', cursor: 'pointer' }}>
                  {Object.entries(SURFACE_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Giá thuê / giờ (VNĐ)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontWeight: '900', color: 'var(--infra-primary-dim)' }}>₫</span>
                  <input name="pricePerHour" type="number" value={form.pricePerHour} onChange={handleChange} className="infra-input" style={{ paddingLeft: '2rem' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="infra-section">
            <h3 className="infra-section-title">
              📍 Vị trí sân
            </h3>
            <div className="infra-input-group">
              <label className="infra-label">Địa chỉ</label>
              <input name="address" value={form.address} onChange={handleChange} className="infra-input" />
            </div>
          </section>

          <section className="infra-section" style={{ borderColor: 'var(--infra-primary-dim)' }}>
            <h4 style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: 'var(--infra-primary-dim)', marginBottom: '1rem', letterSpacing: '0.2em' }}>Thông tin cập nhật</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', borderBottom: '1px solid var(--infra-outline-variant)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--infra-on-surface-variant)', fontWeight: '700' }}>MÃ SÂN</span>
              <span className="infra-id" style={{ fontSize: '10px' }}>#{courtId}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
              <span style={{ color: 'var(--infra-on-surface-variant)', fontWeight: '700' }}>TỔNG ẢNH</span>
              <span style={{ fontWeight: '900' }}>{existingImages.length + newFiles.length} ảnh</span>
            </div>
          </section>

          <div style={{ marginTop: 'auto' }}>
            <button onClick={() => navigate('/admin/courts')} className="infra-btn-outline" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '1rem' }}>
              <ArrowLeftOutlined /> Quay lại danh sách
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCourtUpdate;