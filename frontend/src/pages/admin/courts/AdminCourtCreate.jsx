import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import {
  CloudUploadOutlined,
  DeleteOutlined,
  EyeOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import courtAPI from '../../../services/courtAPI';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';

const AdminCourtCreate = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    pricePerHour: '',
    surfaceType: 'HARD',
  });

  const [imageFiles, setImageFiles] = useState([]); // File[]
  const [imagePreviews, setImagePreviews] = useState([]); // string[] (base64 URLs)

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newFiles = [...imageFiles, ...files];
    setImageFiles(newFiles);

    // previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImagePreviews((prev) => [...prev, ev.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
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

      imageFiles.forEach((file) => {
        formData.append('images', file);
      });

      await courtAPI.create(formData);
      message.success('Tạo sân thành công!');
      navigate('/admin/courts');
    } catch (err) {
      message.error('Tạo sân thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Thêm sân mới</h1>
          <p>Điền thông tin chi tiết để tạo sân tennis mới trong hệ thống.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-outline-admin" onClick={() => navigate('/admin/courts')}>
            Hủy
          </button>
          <button
            className="btn-primary-admin"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Đang tạo...' : '✓ Xác nhận & Tạo mới'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Image upload section */}
        <div className="admin-card" style={{ marginBottom: '20px' }}>
          <div className="admin-card-header">
            <h3>Media Gallery</h3>
            <button
              type="button"
              className="btn-outline-admin"
              style={{ padding: '6px 14px', fontSize: '13px' }}
              onClick={() => fileInputRef.current?.click()}
            >
              <CloudUploadOutlined /> Upload ảnh
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={handleImageSelect}
            />
          </div>
          <div className="admin-card-body">
            {imagePreviews.length === 0 ? (
              <div
                className="image-upload-area"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="upload-icon">
                  <CloudUploadOutlined />
                </div>
                <p>Kéo thả ảnh vào đây hoặc click để chọn</p>
              </div>
            ) : (
              <div className="image-preview-grid">
                {imagePreviews.map((src, idx) => (
                  <div key={idx} className="image-preview-item">
                    <img src={src} alt={`Preview ${idx + 1}`} />
                    <div className="image-preview-actions">
                      <button
                        type="button"
                        className="img-action-btn"
                        onClick={() => window.open(src, '_blank')}
                      >
                        <EyeOutlined />
                      </button>
                      <button
                        type="button"
                        className="img-action-btn"
                        onClick={() => removeImage(idx)}
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                ))}
                {/* Add more button */}
                <div
                  className="image-upload-area"
                  style={{ aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'auto' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <PlusIcon />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Form fields */}
        <div className="admin-card">
          <div className="admin-card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Tên sân</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="VD: Sân Bách Khoa"
                  required
                />
              </div>
              <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Mô tả chi tiết</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Mô tả về sân tennis..."
                />
              </div>
              <div className="admin-form-group">
                <label>Địa chỉ</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Số 1, Đại Cồ Việt..."
                />
              </div>
              <div className="admin-form-group">
                <label>Loại mặt sân</label>
                <select name="surfaceType" value={form.surfaceType} onChange={handleChange}>
                  {Object.entries(SURFACE_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="admin-form-group">
                <label>Giá / giờ (VNĐ)</label>
                <input
                  name="pricePerHour"
                  type="number"
                  value={form.pricePerHour}
                  onChange={handleChange}
                  placeholder="200000"
                  required
                />
              </div>
            </div>
          </div>
        </div>
      </form>

      <button className="btn-back" onClick={() => navigate('/admin/courts')}>
        <ArrowLeftOutlined /> Quay lại danh sách
      </button>
    </div>
  );
};

// Mini plus icon component
const PlusIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export default AdminCourtCreate;
