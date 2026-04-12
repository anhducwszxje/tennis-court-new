import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import courtAPI from '../../../services/courtAPI';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';
import './StaffCourts.css';
import {
  CloudUploadOutlined,
  EyeOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  CheckOutlined
} from '@ant-design/icons';

const StaffCourtCreate = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    pricePerHour: '',
    surfaceType: 'HARD',
    isActive: true
  });

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setImageFiles([...imageFiles, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreviews(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.pricePerHour) {
      message.warning('Vui lòng nhập tên sân và giá');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('address', form.address);
      formData.append('pricePerHour', form.pricePerHour);
      formData.append('surfaceType', form.surfaceType);
      imageFiles.forEach(f => formData.append('images', f));
      await courtAPI.create(formData);
      message.success('Tạo sân thành công!');
      navigate('/staff/courts');
    } catch (err) {
      message.error('Tạo sân thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-container">
      <div className="infra-header" style={{ marginBottom: '2.5rem' }}>
        <div>
          <nav className="infra-breadcrumb">
            <span>Admin</span>
            <span>/</span>
            <span>Sân</span>
            <span>/</span>
            <span className="active">Thêm mới</span>
          </nav>
          <h2 className="infra-title">Thêm <span>sân mới</span></h2>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/staff/courts')} className="infra-btn-outline">
            Hủy bỏ
          </button>
          <button onClick={handleSubmit} disabled={loading} className="infra-btn-primary">
            <CheckOutlined /> {loading ? 'Đang tạo...' : 'Xác nhận tạo sân'}
          </button>
        </div>
      </div>

      <div className="infra-form-grid">
        <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Media Gallery */}
          <section className="infra-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 className="infra-section-title">
                📷 Hình ảnh sân
              </h3>
              <button type="button" onClick={() => fileInputRef.current?.click()} style={{ background: 'none', border: 'none', color: 'var(--infra-primary-dim)', fontSize: '10px', fontWeight: '900', letterSpacing: '0.15em', cursor: 'pointer', textTransform: 'uppercase' }}>
                Tải ảnh lên
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleImageSelect} />
            </div>
            
            <div className="infra-image-grid">
              {imagePreviews.map((src, idx) => (
                <div key={idx} className="infra-image-item">
                  <img src={src} alt="Xem trước" />
                  <div className="infra-image-overlay">
                    <button type="button" onClick={() => window.open(src, '_blank')} className="infra-image-btn"><EyeOutlined /></button>
                    <button type="button" onClick={() => removeImage(idx)} className="infra-image-btn delete-img-btn"><DeleteOutlined /></button>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => fileInputRef.current?.click()} className="infra-upload-btn">
                <CloudUploadOutlined style={{ fontSize: '2rem', color: 'var(--infra-on-surface-variant)' }} />
                <span style={{ fontSize: '8px', fontWeight: '800', textTransform: 'uppercase', color: 'var(--infra-on-surface-variant)', letterSpacing: '0.1em' }}>Chọn ảnh</span>
              </button>
            </div>
          </section>

          {/* Form Fields */}
          <div className="infra-section">
            <div className="infra-input-group">
              <label className="infra-label">Tên sân</label>
              <input name="name" value={form.name} onChange={handleChange} className="infra-input" placeholder="VD: Sân Bách Khoa" />
            </div>
            <div className="infra-input-group">
              <label className="infra-label">Mô tả chi tiết</label>
              <textarea name="description" value={form.description} onChange={handleChange} className="infra-textarea" placeholder="Mô tả về sân tennis..." rows="6"></textarea>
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
                  <input name="pricePerHour" type="number" value={form.pricePerHour} onChange={handleChange} className="infra-input" style={{ paddingLeft: '2rem' }} placeholder="200000" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="infra-section">
            <h3 className="infra-section-title">
              📍 Vị trí sân
            </h3>
            <div className="infra-input-group">
              <label className="infra-label">Địa chỉ</label>
              <input name="address" value={form.address} onChange={handleChange} className="infra-input" placeholder="Số 1, Đại Cồ Việt..." />
            </div>
          </section>

          <div className="infra-section" style={{ borderColor: 'var(--infra-primary-dim)' }}>
            <h4 style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: 'var(--infra-primary-dim)', marginBottom: '1rem', letterSpacing: '0.2em' }}>Tóm tắt</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', borderBottom: '1px solid var(--infra-outline-variant)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--infra-on-surface-variant)', fontWeight: '700' }}>SỐ LƯỢNG ẢNH</span>
              <span style={{ fontWeight: '900' }}>{imageFiles.length} ảnh</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
              <span style={{ color: 'var(--infra-on-surface-variant)', fontWeight: '700' }}>TRẠNG THÁI</span>
              <span style={{ color: 'var(--infra-primary-dim)', fontWeight: '900' }}>Sẵn sàng</span>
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
  );
};

export default StaffCourtCreate;