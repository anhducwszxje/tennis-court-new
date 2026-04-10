import React, { useEffect, useState } from 'react';
import { message } from 'antd';
import {
  StarFilled,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import reviewAPI from '../../../services/reviewAPI';
import '../courts/AdminCourts.css';

const AdminReviewList = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, review: null });
  const [editModal, setEditModal] = useState({ open: false, review: null });
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });
  const [detailModal, setDetailModal] = useState({ open: false, review: null });

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewAPI.getAll();
      setReviews(res?.result || []);
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleDelete = async () => {
    if (!deleteModal.review) return;
    try {
      await reviewAPI.delete(deleteModal.review.id);
      message.success('Đã xóa đánh giá thành công');
      setDeleteModal({ open: false, review: null });
      fetchReviews();
    } catch (err) {
      message.error('Xóa đánh giá thất bại');
    }
  };

  const openEdit = (review) => {
    setEditForm({ rating: review.rating, comment: review.comment || '' });
    setEditModal({ open: true, review });
  };

  const handleEdit = async () => {
    if (!editModal.review) return;
    try {
      await reviewAPI.update(editModal.review.id, editForm);
      message.success('Cập nhật đánh giá thành công');
      setEditModal({ open: false, review: null });
      fetchReviews();
    } catch (err) {
      message.error('Cập nhật thất bại');
    }
  };

  const renderStars = (rating) =>
    [...Array(5)].map((_, i) => (
      <StarFilled key={i} style={{ color: i < rating ? '#faad14' : '#333', fontSize: 14, marginRight: 2 }} />
    ));

  const renderClickableStars = (rating, onChange) =>
    [...Array(5)].map((_, i) => (
      <StarFilled
        key={i}
        style={{ color: i < rating ? '#faad14' : '#444', fontSize: 22, marginRight: 4, cursor: 'pointer' }}
        onClick={() => onChange(i + 1)}
      />
    ));

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div className="premium-container">
      {/* Header */}
      <div className="infra-header">
        <div className="infra-header-info">
          <h1 className="infra-title">Quản lý <span>đánh giá</span></h1>
          <p className="infra-subtitle">
            Xem, chỉnh sửa và quản lý tất cả đánh giá từ khách hàng.
          </p>
        </div>
        <Link to="/" className="infra-btn-outline">
          <HomeOutlined /> Về trang chủ
        </Link>
      </div>

      {/* Stats */}
      <div className="infra-stats-grid">
        <div className="infra-stat-card">
          <p className="infra-stat-label">Tổng đánh giá</p>
          <div className="infra-stat-value">{String(reviews.length).padStart(2, '0')}</div>
        </div>
        <div className="infra-stat-card">
          <p className="infra-stat-label">Đánh giá trung bình</p>
          <div className="infra-stat-value" style={{ color: '#faad14' }}>
            {avgRating} <StarFilled style={{ fontSize: 20, marginLeft: 4 }} />
          </div>
        </div>
        <div className="infra-stat-card">
          <p className="infra-stat-label">5 sao</p>
          <div className="infra-stat-value" style={{ color: '#52c41a' }}>
            {String(reviews.filter(r => r.rating === 5).length).padStart(2, '0')}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="infra-card">
        <div className="infra-card-header">
          <h3 className="infra-card-title">Danh sách đánh giá</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="infra-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Khách hàng</th>
                <th>Sân</th>
                <th>Đánh giá</th>
                <th>Nhận xét</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--infra-on-surface-variant)' }}>Đang tải...</td></tr>
              ) : reviews.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--infra-on-surface-variant)' }}>Chưa có đánh giá nào</td></tr>
              ) : (
                reviews.map((review) => (
                  <tr key={review.id}>
                    <td><span className="infra-id">#{review.id}</span></td>
                    <td><p className="infra-name">{review.userName || 'Ẩn danh'}</p></td>
                    <td>{review.courtName || '—'}</td>
                    <td>{renderStars(review.rating)}</td>
                    <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {review.comment || '—'}
                    </td>
                    <td>
                      <div className="infra-actions">
                        <button onClick={() => setDetailModal({ open: true, review })} className="infra-action-btn" title="Xem chi tiết"><EyeOutlined /></button>
                        <button onClick={() => openEdit(review)} className="infra-action-btn" title="Chỉnh sửa"><EditOutlined /></button>
                        <button onClick={() => setDeleteModal({ open: true, review })} className="infra-action-btn danger" title="Xóa"><DeleteOutlined /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '1.25rem 2rem', borderTop: '1px solid var(--infra-outline-variant)' }}>
          <p style={{ fontSize: 10, fontWeight: 800, color: 'var(--infra-on-surface-variant)', letterSpacing: '0.2em', textTransform: 'uppercase', margin: 0 }}>
            Hiển thị {reviews.length} đánh giá
          </p>
        </div>
      </div>

      {/* Detail Modal */}
      {detailModal.open && (
        <div className="delete-modal-overlay" onClick={() => setDetailModal({ open: false, review: null })}>
          <div className="delete-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520, textAlign: 'left' }}>
            <h3 style={{ marginBottom: 16 }}>Chi tiết đánh giá #{detailModal.review.id}</h3>
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: 'var(--infra-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Khách hàng</span>
              <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{detailModal.review.userName || 'Ẩn danh'}</p>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: 'var(--infra-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Sân</span>
              <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{detailModal.review.courtName || '—'}</p>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: 'var(--infra-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Đánh giá</span>
              <div style={{ marginTop: 4 }}>{renderStars(detailModal.review.rating)}</div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: 'var(--infra-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Nhận xét</span>
              <p style={{ margin: '4px 0 0', lineHeight: 1.6 }}>{detailModal.review.comment || '—'}</p>
            </div>
            {detailModal.review.imagePaths?.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <span style={{ fontSize: 11, color: 'var(--infra-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Ảnh</span>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  {detailModal.review.imagePaths.map((path, i) => (
                    <img key={i} src={path} alt="" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--infra-outline-variant)' }} />
                  ))}
                </div>
              </div>
            )}
            <div className="delete-modal-actions" style={{ marginTop: 20 }}>
              <button className="btn-cancel" onClick={() => setDetailModal({ open: false, review: null })}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal.open && (
        <div className="delete-modal-overlay" onClick={() => setEditModal({ open: false, review: null })}>
          <div className="delete-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480, textAlign: 'left' }}>
            <h3 style={{ marginBottom: 20 }}>Chỉnh sửa đánh giá #{editModal.review.id}</h3>
            <div style={{ marginBottom: 16 }}>
              <label className="infra-label">Đánh giá</label>
              <div>{renderClickableStars(editForm.rating, (val) => setEditForm(prev => ({ ...prev, rating: val })))}</div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label className="infra-label">Nhận xét</label>
              <textarea
                className="infra-textarea"
                value={editForm.comment}
                onChange={e => setEditForm(prev => ({ ...prev, comment: e.target.value }))}
                rows={4}
              />
            </div>
            <div className="delete-modal-actions">
              <button className="btn-cancel" onClick={() => setEditModal({ open: false, review: null })}>Hủy</button>
              <button className="infra-btn-primary" onClick={handleEdit}>Lưu thay đổi</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.open && (
        <div className="delete-modal-overlay" onClick={() => setDeleteModal({ open: false, review: null })}>
          <div className="delete-modal" onClick={e => e.stopPropagation()}>
            <div className="delete-modal-icon">🗑️</div>
            <h3>Xóa đánh giá?</h3>
            <p>Bạn có chắc muốn xóa đánh giá <strong>#{deleteModal.review.id}</strong> của <strong>{deleteModal.review.userName || 'khách hàng'}</strong>?</p>
            <div className="delete-modal-actions">
              <button className="btn-cancel" onClick={() => setDeleteModal({ open: false, review: null })}>Hủy bỏ</button>
              <button className="btn-delete-confirm" onClick={handleDelete}>Xác nhận xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReviewList;
