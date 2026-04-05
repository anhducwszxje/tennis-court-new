import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import {
  CloudUploadOutlined,
  DeleteOutlined,
  EyeOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import courtAPI from '../../../services/courtAPI';
import { SURFACE_TYPE_LABELS } from '../../../utils/constants';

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

  const [courtData, setCourtData] = useState(null);
  const [existingImages, setExistingImages] = useState([]); // existing image URLs
  const [newFiles, setNewFiles] = useState([]); // File[]
  const [newPreviews, setNewPreviews] = useState([]); // base64[]

  useEffect(() => {
    const fetchCourt = async () => {
      try {
        const res = await courtAPI.getById(courtId);
        const court = res?.result;
        setCourtData(court);
        setForm({
          name: court.name || '',
          description: court.description || '',
          address: court.address || '',
          pricePerHour: court.pricePerHour || '',
          surfaceType: court.surfaceType || 'HARD',
        });
        setExistingImages(court.images || []);
      } catch (err) {
        console.error('Failed to fetch court:', err);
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
      reader.onload = (ev) => {
        setNewPreviews((prev) => [...prev, ev.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (index) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.pricePerHour) {
      message.warning('Vui lòng nhập tên sân và giá');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('address', form.address);
      formData.append('pricePerHour', form.pricePerHour);
      formData.append('surfaceType', form.surfaceType);

      newFiles.forEach((file) => {
        formData.append('images', file);
      });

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
    // Xử lý double slash và đảm bảo path đúng
    const cleanPath = url.startsWith('/') ? url.substring(1) : url;
    return `${BASE_URL.replace(/\/$/, '')}/${cleanPath}`;
  };

  const removeExistingImage = async (imageId) => {
    try {
      await courtAPI.deleteImage(imageId);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
      message.success('Đã xóa ảnh');
    } catch (err) {
      console.error('Failed to delete image:', err);
      message.error('Không thể xóa ảnh');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: '#666' }}>
        Đang tải thông tin sân...
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Cập nhật sân</h1>
          <p>Chỉnh sửa thông tin và hình ảnh cho sân #{courtId}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-outline-admin" onClick={() => navigate('/admin/courts')}>
            Hủy
          </button>
          <button
            className="btn-primary-admin"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? 'Đang lưu...' : '✓ Lưu thay đổi'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Existing images */}
        <div className="admin-card" style={{ marginBottom: '20px' }}>
          <div className="admin-card-header">
            <h3>Ảnh hiện tại</h3>
            <button
              type="button"
              className="btn-outline-admin"
              style={{ padding: '6px 14px', fontSize: '13px' }}
              onClick={() => fileInputRef.current?.click()}
            >
              <CloudUploadOutlined /> Thêm ảnh mới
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
            {existingImages.length === 0 && newPreviews.length === 0 ? (
              <div
                className="image-upload-area"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="upload-icon"><CloudUploadOutlined /></div>
                <p>Chưa có ảnh. Click để upload</p>
              </div>
            ) : (
              <div className="image-preview-grid">
                {/* Existing images */}
                {existingImages.map((img, idx) => (
                  <div key={`existing-${idx}`} className="image-preview-item">
                    <img
                      src={getFullImageUrl(img.url)}
                      alt={`Ảnh ${idx + 1}`}
                      onError={(e) => { e.target.src = '/placeholder-court.jpg'; }}
                    />
                    <div className="image-preview-actions">
                      <button
                        type="button"
                        className="img-action-btn"
                        onClick={() => window.open(getFullImageUrl(img.url), '_blank')}
                      >
                        <EyeOutlined />
                      </button>
                      <button
                        type="button"
                        className="img-action-btn delete"
                        onClick={() => removeExistingImage(img.id)}
                        title="Xóa ảnh"
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                ))}
                {/* New uploads */}
                {newPreviews.map((src, idx) => (
                  <div key={`new-${idx}`} className="image-preview-item" style={{ border: '1px solid #c9f31d' }}>
                    <img src={src} alt={`New ${idx + 1}`} />
                    <div className="image-preview-actions" style={{ opacity: 1 }}>
                      <button
                        type="button"
                        className="img-action-btn"
                        onClick={() => removeNewImage(idx)}
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Form */}
        <div className="admin-card">
          <div className="admin-card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="admin-form-group">
                <label>ID (không sửa được)</label>
                <input value={`#${courtId}`} disabled style={{ opacity: 0.5 }} />
              </div>
              <div className="admin-form-group">
                <label>Trạng thái (dùng toggle ở danh sách)</label>
                <input
                  value={courtData?.isActive ? 'Đang hoạt động' : 'Đang bảo trì'}
                  disabled
                  style={{ opacity: 0.5 }}
                />
              </div>
              <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Tên sân</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Mô tả</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>
              <div className="admin-form-group">
                <label>Địa chỉ</label>
                <input name="address" value={form.address} onChange={handleChange} />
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

export default AdminCourtUpdate;
