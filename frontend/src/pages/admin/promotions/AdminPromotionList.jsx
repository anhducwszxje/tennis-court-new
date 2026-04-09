import React, { useEffect, useState } from 'react';
import { message, Descriptions, Tag } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  HomeOutlined,
  TagOutlined,
} from '@ant-design/icons';
import promotionAPI from '../../../services/promotionAPI';
import '../courts/AdminCourts.css';

const PROMOTION_TYPE_LABELS = {
  LIMITED: 'Theo đợt',
  UNLIMITED: 'Vô thời hạn',
};

const DISCOUNT_TYPE_LABELS = {
  PERCENTAGE: 'Phần trăm (%)',
  FIXED_AMOUNT: 'Số tiền cố định',
};

const STATUS_LABELS = {
  ACTIVE: 'Hoạt động',
  INACTIVE: 'Ngưng',
  EXPIRED: 'Hết hạn',
};

const STATUS_CLASS = {
  ACTIVE: 'active',
  INACTIVE: 'maintenance',
  EXPIRED: 'maintenance',
};

const AdminPromotionList = () => {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, promo: null });
  const [formModal, setFormModal] = useState({ open: false, promo: null });
  const [detailModal, setDetailModal] = useState({ open: false, promo: null });
  const [form, setForm] = useState({
    name: '',
    promotionCode: '',
    promotionType: 'LIMITED',
    discountType: 'PERCENTAGE',
    discountValue: 0,
    minBookingValue: 0,
    startDate: '',
    endDate: '',
    timeStart: '',
    timeEnd: '',
    usageLimitTotal: '',
    usageLimitPerUserTotal: '',
    usageLimitPerUserPerDay: '',
    autoApply: true,
    status: 'ACTIVE',
  });

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const res = await promotionAPI.getAll();
      setPromotions(res?.result || []);
    } catch (err) {
      console.error('Failed to fetch promotions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPromotions(); }, []);

  const resetForm = () => setForm({
    name: '', promotionCode: '', promotionType: 'LIMITED', discountType: 'PERCENTAGE',
    discountValue: 0, minBookingValue: 0, startDate: '', endDate: '', timeStart: '', timeEnd: '',
    usageLimitTotal: '', usageLimitPerUserTotal: '', usageLimitPerUserPerDay: '', autoApply: true, status: 'ACTIVE',
  });

  const openCreate = () => { resetForm(); setFormModal({ open: true, promo: null }); };

  const openEdit = (promo) => {
    setForm({
      name: promo.name || '',
      promotionCode: promo.promotionCode || '',
      promotionType: promo.promotionType || 'LIMITED',
      discountType: promo.discountType || 'PERCENTAGE',
      discountValue: promo.discountValue || 0,
      minBookingValue: promo.minBookingValue || 0,
      startDate: promo.startDate || '',
      endDate: promo.endDate || '',
      timeStart: promo.timeStart || '',
      timeEnd: promo.timeEnd || '',
      usageLimitTotal: promo.usageLimitTotal ?? '',
      usageLimitPerUserTotal: promo.usageLimitPerUserTotal ?? '',
      usageLimitPerUserPerDay: promo.usageLimitPerUserPerDay ?? '',
      autoApply: promo.autoApply ?? true,
      status: promo.status || 'ACTIVE',
    });
    setFormModal({ open: true, promo });
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) { message.warning('Vui lòng nhập tên khuyến mãi'); return; }
    const payload = {
      ...form,
      discountValue: Number(form.discountValue),
      minBookingValue: Number(form.minBookingValue) || null,
      usageLimitTotal: form.usageLimitTotal ? Number(form.usageLimitTotal) : null,
      usageLimitPerUserTotal: form.usageLimitPerUserTotal ? Number(form.usageLimitPerUserTotal) : null,
      usageLimitPerUserPerDay: form.usageLimitPerUserPerDay ? Number(form.usageLimitPerUserPerDay) : null,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      timeStart: form.timeStart || null,
      timeEnd: form.timeEnd || null,
    };
    try {
      if (formModal.promo) {
        await promotionAPI.update(formModal.promo.id, payload);
        message.success('Cập nhật khuyến mãi thành công');
      } else {
        await promotionAPI.create(payload);
        message.success('Tạo khuyến mãi thành công');
      }
      setFormModal({ open: false, promo: null });
      fetchPromotions();
    } catch (err) {
      message.error('Thao tác thất bại');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.promo) return;
    try {
      await promotionAPI.delete(deleteModal.promo.id);
      message.success('Đã vô hiệu hóa khuyến mãi');
      setDeleteModal({ open: false, promo: null });
      fetchPromotions();
    } catch (err) {
      message.error('Thao tác thất bại');
    }
  };

  const formatCurrency = (v) => v ? new Intl.NumberFormat('vi-VN').format(v) + 'đ' : '—';

  return (
    <div className="premium-container">
      {/* Header */}
      <div className="infra-header">
        <div className="infra-header-info">
          <h1 className="infra-title">Quản lý <span>khuyến mãi</span></h1>
          <p className="infra-subtitle">Tạo, chỉnh sửa và quản lý mã khuyến mãi cho hệ thống đặt sân.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/" className="infra-btn-outline"><HomeOutlined /> Về trang chủ</Link>
          <button onClick={openCreate} className="infra-btn-primary"><PlusOutlined /> Tạo khuyến mãi</button>
        </div>
      </div>

      {/* Stats */}
      <div className="infra-stats-grid">
        <div className="infra-stat-card">
          <p className="infra-stat-label">Tổng khuyến mãi</p>
          <div className="infra-stat-value">{String(promotions.length).padStart(2, '0')}</div>
        </div>
        <div className="infra-stat-card">
          <p className="infra-stat-label">Đang hoạt động</p>
          <div className="infra-stat-value" style={{ color: '#16a34a' }}>
            {String(promotions.filter(p => p.status === 'ACTIVE').length).padStart(2, '0')}
          </div>
        </div>
        <div className="infra-stat-card">
          <p className="infra-stat-label">Hết hạn / Ngưng</p>
          <div className="infra-stat-value" style={{ color: 'var(--infra-error)' }}>
            {String(promotions.filter(p => p.status !== 'ACTIVE').length).padStart(2, '0')}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="infra-card">
        <div className="infra-card-header">
          <h3 className="infra-card-title">Danh sách khuyến mãi</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="infra-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên</th>
                <th>Mã code</th>
                <th>Loại</th>
                <th>Giảm giá</th>
                <th>Thời gian</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--infra-on-surface-variant)' }}>Đang tải...</td></tr>
              ) : promotions.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--infra-on-surface-variant)' }}>Chưa có khuyến mãi nào</td></tr>
              ) : (
                promotions.map((p) => (
                  <tr key={p.id}>
                    <td><span className="infra-id">#{p.id}</span></td>
                    <td><p className="infra-name">{p.name}</p></td>
                    <td><span className="infra-surface-badge"><TagOutlined style={{ marginRight: 4 }} />{p.promotionCode || '—'}</span></td>
                    <td>{PROMOTION_TYPE_LABELS[p.promotionType] || p.promotionType}</td>
                    <td>
                      <span className="infra-price">
                        {p.discountType === 'PERCENTAGE' ? `${p.discountValue}%` : formatCurrency(p.discountValue)}
                      </span>
                    </td>
                    <td style={{ fontSize: 11 }}>
                      {p.startDate && p.endDate ? `${p.startDate} → ${p.endDate}` : 'Không giới hạn'}
                    </td>
                    <td>
                      <div className="infra-status-wrap">
                        <span className={`infra-status-dot ${STATUS_CLASS[p.status] || 'maintenance'}`}></span>
                        <span className="infra-status-text">{STATUS_LABELS[p.status] || p.status}</span>
                      </div>
                    </td>
                    <td>
                      <div className="infra-actions">
                        <button onClick={() => setDetailModal({ open: true, promo: p })} className="infra-action-btn" title="Xem"><EyeOutlined /></button>
                        <button onClick={() => openEdit(p)} className="infra-action-btn" title="Sửa"><EditOutlined /></button>
                        <button onClick={() => setDeleteModal({ open: true, promo: p })} className="infra-action-btn danger" title="Xóa"><DeleteOutlined /></button>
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
            Hiển thị {promotions.length} khuyến mãi
          </p>
        </div>
      </div>

      {/* Detail Modal */}
      {detailModal.open && (
        <div className="delete-modal-overlay" onClick={() => setDetailModal({ open: false, promo: null })}>
          <div className="delete-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520, textAlign: 'left' }}>
            <h3 style={{ marginBottom: 20 }}>Chi tiết khuyến mãi #{detailModal.promo.id}</h3>
            <Descriptions 
              bordered 
              column={1} 
              size="small"
              labelStyle={{ width: '140px', fontWeight: 'bold', color: 'var(--infra-on-surface-variant)' }}
              contentStyle={{ background: 'var(--infra-surface)', borderColor: 'var(--infra-outline-variant)' }}
            >
              <Descriptions.Item label="Tên">{detailModal.promo.name}</Descriptions.Item>
              <Descriptions.Item label="Mã code">
                {detailModal.promo.promotionCode ? <Tag color="blue">{detailModal.promo.promotionCode}</Tag> : '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Loại">
                {PROMOTION_TYPE_LABELS[detailModal.promo.promotionType] || detailModal.promo.promotionType}
              </Descriptions.Item>
              <Descriptions.Item label="Giảm giá">
                <span className="infra-price" style={{ fontSize: 14 }}>
                  {detailModal.promo.discountType === 'PERCENTAGE' 
                    ? `${detailModal.promo.discountValue}%` 
                    : formatCurrency(detailModal.promo.discountValue)}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Min booking">{formatCurrency(detailModal.promo.minBookingValue)}</Descriptions.Item>
              <Descriptions.Item label="Thời gian">
                {detailModal.promo.startDate && detailModal.promo.endDate 
                  ? `${detailModal.promo.startDate} → ${detailModal.promo.endDate}` 
                  : 'Không giới hạn'}
              </Descriptions.Item>
              <Descriptions.Item label="Giờ áp dụng">
                {detailModal.promo.timeStart && detailModal.promo.timeEnd 
                  ? `${detailModal.promo.timeStart} - ${detailModal.promo.timeEnd}` 
                  : 'Cả ngày'}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={STATUS_CLASS[detailModal.promo.status] === 'active' ? 'success' : 'error'}>
                  {STATUS_LABELS[detailModal.promo.status]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Auto-apply">
                {detailModal.promo.autoApply ? 'Bật' : 'Tắt'}
              </Descriptions.Item>
            </Descriptions>
            <div className="delete-modal-actions" style={{ marginTop: 20 }}>
              <button className="btn-cancel" onClick={() => setDetailModal({ open: false, promo: null })}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {formModal.open && (
        <div className="delete-modal-overlay" onClick={() => setFormModal({ open: false, promo: null })}>
          <div className="delete-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560, textAlign: 'left', maxHeight: '85vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: 20 }}>
              {formModal.promo ? `Sửa khuyến mãi #${formModal.promo.id}` : 'Tạo khuyến mãi mới'}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="infra-input-group">
                <label className="infra-label">Tên khuyến mãi *</label>
                <input className="infra-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Mã code</label>
                <input className="infra-input" value={form.promotionCode} onChange={e => setForm(p => ({ ...p, promotionCode: e.target.value }))} placeholder="VD: SUMMER20" />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Loại khuyến mãi</label>
                <select className="infra-input" value={form.promotionType} onChange={e => setForm(p => ({ ...p, promotionType: e.target.value }))}>
                  <option value="LIMITED">Theo đợt</option>
                  <option value="UNLIMITED">Vô thời hạn</option>
                </select>
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Loại giảm giá</label>
                <select className="infra-input" value={form.discountType} onChange={e => setForm(p => ({ ...p, discountType: e.target.value }))}>
                  <option value="PERCENTAGE">Phần trăm (%)</option>
                  <option value="FIXED_AMOUNT">Số tiền cố định</option>
                </select>
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Giá trị giảm</label>
                <input className="infra-input" type="number" value={form.discountValue} onChange={e => setForm(p => ({ ...p, discountValue: e.target.value }))} />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Giá trị booking tối thiểu</label>
                <input className="infra-input" type="number" value={form.minBookingValue} onChange={e => setForm(p => ({ ...p, minBookingValue: e.target.value }))} />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Ngày bắt đầu</label>
                <input className="infra-input" type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Ngày kết thúc</label>
                <input className="infra-input" type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Giờ áp dụng từ</label>
                <input className="infra-input" type="time" value={form.timeStart} onChange={e => setForm(p => ({ ...p, timeStart: e.target.value }))} />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Giờ áp dụng đến</label>
                <input className="infra-input" type="time" value={form.timeEnd} onChange={e => setForm(p => ({ ...p, timeEnd: e.target.value }))} />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Giới hạn tổng lượt</label>
                <input className="infra-input" type="number" value={form.usageLimitTotal} onChange={e => setForm(p => ({ ...p, usageLimitTotal: e.target.value }))} placeholder="Bỏ trống = không giới hạn" />
              </div>
              <div className="infra-input-group">
                <label className="infra-label">Trạng thái</label>
                <select className="infra-input" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="INACTIVE">Ngưng</option>
                  <option value="EXPIRED">Hết hạn</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <label className="toggle-switch">
                <input type="checkbox" checked={form.autoApply} onChange={e => setForm(p => ({ ...p, autoApply: e.target.checked }))} />
                <span className="toggle-slider" />
              </label>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Auto-apply (tự động gợi ý cho khách)</span>
            </div>

            <div className="delete-modal-actions" style={{ marginTop: 24 }}>
              <button className="btn-cancel" onClick={() => setFormModal({ open: false, promo: null })}>Hủy</button>
              <button className="infra-btn-primary" onClick={handleSubmit}>
                {formModal.promo ? 'Lưu thay đổi' : 'Tạo khuyến mãi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.open && (
        <div className="delete-modal-overlay" onClick={() => setDeleteModal({ open: false, promo: null })}>
          <div className="delete-modal" onClick={e => e.stopPropagation()}>
            <div className="delete-modal-icon">🗑️</div>
            <h3>Vô hiệu hóa khuyến mãi?</h3>
            <p>Khuyến mãi <strong>{deleteModal.promo.name}</strong> sẽ bị chuyển sang trạng thái Ngưng hoạt động.</p>
            <div className="delete-modal-actions">
              <button className="btn-cancel" onClick={() => setDeleteModal({ open: false, promo: null })}>Hủy bỏ</button>
              <button className="btn-delete-confirm" onClick={handleDelete}>Xác nhận</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPromotionList;
