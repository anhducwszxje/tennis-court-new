import React, { useState, useEffect } from 'react';
import {
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  CalendarOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { message, Modal } from 'antd';
import { motion } from 'framer-motion';
import api from '../../services/api';
import bookingServiceUsageAPI from '../../services/bookingServiceUsageAPI';
import {
  updateCheckinStatus,
  updateCheckoutStatus,
} from '../../services/bookingAPI';
import './StaffPages.css';

/**
 * StaffBookings - Trang quản lý đặt sân của Nhân viên.
 */

const STATUS_LABELS = {
  CONFIRMED: 'Đã xác nhận',
  PENDING: 'Chờ xác nhận',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
};

const STATUS_CLASS = {
  CONFIRMED: 'confirmed',
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const PAYMENT_STATUS_LABELS = {
  PENDING: 'Chưa thanh toán',
  DEPOSITED: 'Đã đặt cọc',
  PAID: 'Đã thanh toán đủ',
  FAILED: 'Thanh toán thất bại',
  REFUNDED: 'Đã hoàn tiền',
};

const PAYMENT_STATUS_CLASS = {
  PENDING: 'pending',
  DEPOSITED: 'deposited',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

const normalizePaymentStatus = (paymentStatus) => paymentStatus || 'PENDING';

const StaffBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [courtFilter, setCourtFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [checkinLoadingId, setCheckinLoadingId] = useState(null);
  const [checkoutLoadingId, setCheckoutLoadingId] = useState(null);
  const [serviceUsages, setServiceUsages] = useState([]);
  const [usageLoading, setUsageLoading] = useState(false);
  const [usageSubmitting, setUsageSubmitting] = useState(false);
  const [extraServices, setExtraServices] = useState([]);
  const [usageForm, setUsageForm] = useState({
    extraServiceId: '',
    unitPrice: '',
    quantity: 1,
    note: '',
  });

  const pageSize = 10;
  const selectedPaymentStatusKey = normalizePaymentStatus(selectedBooking?.paymentStatus);

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings/getAllBookings');
      setBookings(response.result || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const patchBookingState = (bookingId, patchData) => {
    setBookings((prev) =>
      prev.map((item) => (item.id === bookingId ? { ...item, ...patchData } : item))
    );

    setSelectedBooking((prev) => {
      if (!prev || prev.id !== bookingId) return prev;
      return { ...prev, ...patchData };
    });
  };

  const handleStatusChange = (booking, newStatus) => {
    if (booking.status === newStatus) return;

    Modal.confirm({
      title: 'Cập nhật trạng thái',
      content: `Bạn có chắc muốn chuyển trạng thái booking #${booking.id} thành "${STATUS_LABELS[newStatus]}"?`,
      okText: 'Cập nhật',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          if (newStatus === 'CONFIRMED') {
            await api.put(`/bookings/${booking.id}/confirm`);
          } else if (newStatus === 'CANCELLED') {
            await api.put(`/bookings/${booking.id}/cancel`);
          } else if (newStatus === 'COMPLETED') {
            await api.put(`/bookings/${booking.id}/complete`);
          } else if (newStatus === 'PENDING') {
            await api.put(`/bookings/${booking.id}/pending`);
          } else {
            await api.put(`/bookings/${booking.id}/status`, { status: newStatus });
          }

          message.success(`Đã cập nhật trạng thái booking #${booking.id}`);
          fetchAllBookings();
        } catch (error) {
          console.error('Error updating status:', error);
          message.error('Cập nhật trạng thái thất bại');
        }
      },
    });
  };

  const handleConfirm = (bookingId) => {
    Modal.confirm({
      title: 'Xác nhận booking',
      content: `Bạn có chắc muốn xác nhận booking #${bookingId}?`,
      okText: 'Xác nhận',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await api.put(`/bookings/${bookingId}/confirm`);
          message.success(`Đã xác nhận booking #${bookingId}`);
          fetchAllBookings();
        } catch (error) {
          console.error('Error confirming booking:', error);
          message.error('Xác nhận booking thất bại');
        }
      },
    });
  };

  const handleCancel = (bookingId) => {
    Modal.confirm({
      title: 'Hủy booking',
      content: `Bạn có chắc muốn hủy booking #${bookingId}? Hành động này không thể hoàn tác.`,
      okText: 'Hủy booking',
      cancelText: 'Quay lại',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.put(`/bookings/${bookingId}/cancel`);
          message.success(`Đã hủy booking #${bookingId}`);
          fetchAllBookings();
        } catch (error) {
          console.error('Error cancelling booking:', error);
          message.error('Hủy booking thất bại');
        }
      },
    });
  };

  const handleToggleCheckin = async (booking, checked) => {
    if (booking.status === 'CANCELLED') return;

    try {
      setCheckinLoadingId(booking.id);
      await updateCheckinStatus(booking.id, checked);

      patchBookingState(booking.id, {
        checkinStatus: checked,
        ...(checked === false ? { checkoutStatus: false } : {}),
      });

      message.success(
        checked
          ? `Đã cập nhật check-in cho booking #${booking.id}`
          : `Đã bỏ check-in cho booking #${booking.id}`
      );
    } catch (error) {
      console.error('Error updating checkin status:', error);
      message.error('Cập nhật check-in thất bại');
    } finally {
      setCheckinLoadingId(null);
    }
  };

  const handleToggleCheckout = async (booking, checked) => {
    if (booking.status === 'CANCELLED') return;

    if (checked && !booking.checkinStatus) {
      message.warning('Phải check-in trước khi check-out');
      return;
    }

    try {
      setCheckoutLoadingId(booking.id);
      await updateCheckoutStatus(booking.id, checked);

      patchBookingState(booking.id, {
        checkoutStatus: checked,
        status: checked ? 'COMPLETED' : booking.status,
      });

      message.success(
        checked
          ? `Đã cập nhật check-out cho booking #${booking.id}`
          : `Đã bỏ check-out cho booking #${booking.id}`
      );
    } catch (error) {
      console.error('Error updating checkout status:', error);
      message.error('Cập nhật check-out thất bại');
    } finally {
      setCheckoutLoadingId(null);
    }
  };

  const handleViewDetail = (booking) => {
    setSelectedBooking(booking);
    setServiceUsages([]);
    setShowDetailModal(true);
    fetchServiceUsages(booking.id);
    fetchExtraServices();
  };

  const fetchServiceUsages = async (bookingId) => {
    try {
      setUsageLoading(true);
      const data = await bookingServiceUsageAPI.listByBooking(bookingId);
      const usages = Array.isArray(data) ? data : [];
      setServiceUsages(usages);

      const dynamicServicesPrice = usages.reduce(
        (sum, usage) => sum + (Number(usage.lineTotal) || 0),
        0
      );

      patchBookingState(bookingId, {
        servicesPrice: dynamicServicesPrice,
      });
    } catch (error) {
      console.error('Error fetching service usages:', error);
      setServiceUsages([]);
    } finally {
      setUsageLoading(false);
    }
  };

  const fetchExtraServices = async () => {
    if (extraServices.length > 0) return;

    try {
      const response = await api.get('/extra-services');
      setExtraServices(response.result || []);
    } catch (error) {
      console.error('Error fetching extra services:', error);
      setExtraServices([]);
    }
  };

  const canEditServiceUsages =
    !!selectedBooking &&
    !!selectedBooking.checkinStatus &&
    !selectedBooking.checkoutStatus &&
    selectedBooking.status !== 'CANCELLED' &&
    selectedBooking.status !== 'COMPLETED';

  const handleAddServiceUsage = async () => {
    if (!selectedBooking) return;

    const payload = {
      extraServiceId: usageForm.extraServiceId ? Number(usageForm.extraServiceId) : null,
      unitPrice: usageForm.unitPrice !== '' ? Number(usageForm.unitPrice) : null,
      quantity: usageForm.quantity ? Number(usageForm.quantity) : 1,
      note: usageForm.note || null,
    };

    if (!payload.extraServiceId) {
      message.warning('Vui lòng chọn dịch vụ');
      return;
    }

    try {
      setUsageSubmitting(true);
      await bookingServiceUsageAPI.add(selectedBooking.id, payload);
      await fetchServiceUsages(selectedBooking.id);
      setUsageForm({ extraServiceId: '', unitPrice: '', quantity: 1, note: '' });
      message.success('Đã thêm dịch vụ phát sinh');
    } catch (error) {
      console.error('Error adding service usage:', error);
      message.error('Thêm dịch vụ phát sinh thất bại');
    } finally {
      setUsageSubmitting(false);
    }
  };

  const handleUpdateServiceUsage = async (usage) => {
    if (!selectedBooking) return;

    const unitPriceInput = window.prompt('Đơn giá mới', String(usage.unitPrice ?? ''));
    if (unitPriceInput === null) return;

    const quantityInput = window.prompt('Số lượng mới', String(usage.quantity ?? 1));
    if (quantityInput === null) return;

    const noteInput = window.prompt('Ghi chú', usage.note || '');
    if (noteInput === null) return;

    try {
      await bookingServiceUsageAPI.update(selectedBooking.id, usage.id, {
        unitPrice: Number(unitPriceInput),
        quantity: Number(quantityInput),
        note: noteInput,
      });

      await fetchServiceUsages(selectedBooking.id);
      message.success('Đã cập nhật dịch vụ phát sinh');
    } catch (error) {
      console.error('Error updating service usage:', error);
      message.error('Cập nhật dịch vụ phát sinh thất bại');
    }
  };

  const handleDeleteServiceUsage = (usageId) => {
    if (!selectedBooking) return;

    Modal.confirm({
      title: 'Xóa dịch vụ phát sinh',
      content: 'Bạn có chắc muốn xóa dòng dịch vụ này?',
      okText: 'Xóa',
      okButtonProps: { danger: true },
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await bookingServiceUsageAPI.remove(selectedBooking.id, usageId);
          await fetchServiceUsages(selectedBooking.id);
          message.success('Đã xóa dịch vụ phát sinh');
        } catch (error) {
          console.error('Error deleting service usage:', error);
          message.error('Xóa dịch vụ phát sinh thất bại');
        }
      },
    });
  };

  const handleDirectCheckout = async (booking) => {
    if (!booking) return;

    if (booking.status === 'CANCELLED') {
      message.warning('Booking đã hủy, không thể checkout');
      return;
    }

    if (!booking.checkinStatus) {
      message.warning('Phải check-in trước khi check-out');
      return;
    }

    try {
      setCheckoutLoadingId(booking.id);
      await updateCheckoutStatus(booking.id, true);
      await api.put(`/bookings/${booking.id}/complete`);

      patchBookingState(booking.id, {
        checkoutStatus: true,
        status: 'COMPLETED',
      });

      message.success(`Đã checkout booking #${booking.id}`);
      setShowDetailModal(false);
      fetchAllBookings();
    } catch (error) {
      console.error('Error direct checkout:', error);
      message.error('Checkout thất bại');
    } finally {
      setCheckoutLoadingId(null);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchSearch =
      !searchTerm ||
      String(booking.id).includes(searchTerm) ||
      (booking.userName &&
        booking.userName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (booking.courtName &&
        booking.courtName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchStatus = statusFilter === 'ALL' || booking.status === statusFilter;
    const matchCourt = courtFilter === 'ALL' || booking.courtName === courtFilter;

    return matchSearch && matchStatus && matchCourt;
  });

  const totalPages = Math.ceil(filteredBookings.length / pageSize);

  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getVisiblePages = () => {
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    let startPage = Math.max(1, currentPage - 2);
    let endPage = startPage + maxVisiblePages - 1;

    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = endPage - maxVisiblePages + 1;
    }

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, i) => startPage + i
    );
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, courtFilter]);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';

    try {
      const date = new Date(dateStr);
      return date.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '—';

    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const formatPrice = (price) => {
    if (!price) return '—';
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
  };

  const getDisplayedTotal = (booking) => {
    const courtPrice = Number(booking?.totalPrice) || 0;
    const servicesPrice = Number(booking?.servicesPrice) || 0;
    const penalty = Number(booking?.lateCheckoutPenalty) || 0;
    return courtPrice + servicesPrice + penalty;
  };

  const getUniqueCourtNames = () => {
    return [...new Set(bookings.map((b) => b.courtName).filter(Boolean))];
  };

  const fetchedServiceUsageTotal = serviceUsages.reduce(
    (sum, item) => sum + (Number(item.lineTotal) || 0),
    0
  );

  const serviceUsageTotal =
    serviceUsages.length > 0
      ? fetchedServiceUsageTotal
      : Number(selectedBooking?.servicesPrice) || 0;

  const finalTotal =
    (Number(selectedBooking?.totalPrice) || 0) +
    serviceUsageTotal +
    (Number(selectedBooking?.lateCheckoutPenalty) || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="staff-page-header">
        <div className="staff-page-header-left">
          <h2>Quản lý đặt sân</h2>
          <p>
            Theo dõi, xác nhận và quản lý các lượt đặt sân ({filteredBookings.length}{' '}
            booking)
          </p>
        </div>
      </div>

      <div className="staff-filter-bar">
        <div className="staff-filter-search">
          <SearchOutlined className="filter-search-icon" />
          <input
            type="text"
            placeholder="Tìm theo mã, khách hàng, sân..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="staff-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PENDING">Chờ xác nhận</option>
          <option value="CONFIRMED">Đã xác nhận</option>
          <option value="COMPLETED">Hoàn tất</option>
          <option value="CANCELLED">Đã hủy</option>
        </select>

        <select
          className="staff-filter-select"
          value={courtFilter}
          onChange={(e) => setCourtFilter(e.target.value)}
        >
          <option value="ALL">Tất cả sân</option>
          {getUniqueCourtNames().map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="staff-data-card">
        {loading ? (
          <div className="staff-loading">
            <div className="loading-spinner" />
          </div>
        ) : paginatedBookings.length === 0 ? (
          <div className="staff-empty-state">
            <div className="empty-icon">
              <CalendarOutlined />
            </div>
            <h4>Không có booking nào</h4>
            <p>Thử thay đổi bộ lọc để tìm kiếm</p>
          </div>
        ) : (
          <>
            <table className="staff-data-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Khách hàng</th>
                  <th>Sân</th>
                  <th>Thời gian</th>
                  <th>Tổng tiền</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: 'right' }}>Hành động</th>
                </tr>
              </thead>

              <tbody>
                {paginatedBookings.map((booking, index) => {
                  const isCancelled = booking.status === 'CANCELLED';

                  return (
                    <tr key={booking.id || index}>
                      <td className="infra-id">BK-{booking.id}</td>

                      <td>
                        <div className="table-user-cell">
                          <div className="table-user-avatar avatar-blue">
                            {(booking.userName || 'U').charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <div className="table-user-name">
                              {booking.userName || '—'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="infra-subtitle">{booking.courtName || '—'}</td>

                      <td className="infra-subtitle">
                        <div>
                          {formatTime(booking.startTime)} -{' '}
                          {formatTime(booking.endTime)}
                        </div>

                        <div className="table-user-email">
                          {booking.startTime
                            ? new Date(booking.startTime).toLocaleDateString('vi-VN')
                            : ''}
                        </div>
                      </td>

                      <td
                        className="infra-price"
                        style={{ color: 'var(--infra-primary-dim)' }}
                      >
                        {formatPrice(getDisplayedTotal(booking))}
                      </td>

                      <td>
                        <label className="staff-check-cell">
                          <input
                            type="checkbox"
                            checked={!!booking.checkinStatus}
                            disabled={isCancelled || checkinLoadingId === booking.id}
                            onChange={(e) =>
                              handleToggleCheckin(booking, e.target.checked)
                            }
                          />
                          <span className="staff-check-custom" />
                        </label>
                      </td>

                      <td>
                        <label className="staff-check-cell">
                          <input
                            type="checkbox"
                            checked={!!booking.checkoutStatus}
                            disabled={
                              isCancelled ||
                              !booking.checkinStatus ||
                              checkoutLoadingId === booking.id
                            }
                            onChange={(e) =>
                              handleToggleCheckout(booking, e.target.checked)
                            }
                          />
                          <span className="staff-check-custom staff-check-custom-checkout" />
                        </label>
                      </td>

                      <td>
                        <select
                          className="staff-form-select"
                          value={booking.status}
                          onChange={(e) =>
                            handleStatusChange(booking, e.target.value)
                          }
                          disabled={booking.status === 'CANCELLED'}
                          style={{
                            padding: '6px 10px',
                            fontSize: '13px',
                            minWidth: '130px',
                            opacity: booking.status === 'CANCELLED' ? 0.6 : 1,
                            cursor:
                              booking.status === 'CANCELLED'
                                ? 'not-allowed'
                                : 'pointer',
                          }}
                        >
                          {Object.keys(STATUS_LABELS).map((key) => (
                            <option key={key} value={key}>
                              {STATUS_LABELS[key]}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>
                        <div
                          className="table-actions"
                          style={{ justifyContent: 'flex-end' }}
                        >
                          <button
                            className="table-action-btn"
                            title="Chi tiết"
                            onClick={() => handleViewDetail(booking)}
                          >
                            <EyeOutlined />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="staff-table-footer">
              <div className="staff-table-count">
                Hiển thị {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filteredBookings.length)} trong{' '}
                {filteredBookings.length}
              </div>

              <div className="staff-pagination">
                <button
                  className="staff-page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  <LeftOutlined />
                </button>

                {getVisiblePages().map((page) => (
                  <button
                    key={page}
                    className={`staff-page-btn ${
                      currentPage === page ? 'active' : ''
                    }`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  className="staff-page-btn"
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                >
                  <RightOutlined />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {showDetailModal && selectedBooking && (
        <div
          className="staff-modal-overlay"
          onClick={() => setShowDetailModal(false)}
        >
          <div className="staff-modal" onClick={(e) => e.stopPropagation()}>
            <div className="staff-modal-header">
              <h3>Chi tiết Booking #{selectedBooking.id}</h3>

              <button
                className="staff-modal-close"
                onClick={() => setShowDetailModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="staff-modal-body">
              <div className="staff-form-group">
                <label className="staff-form-label">Mã booking</label>
                <div className="staff-modal-value" style={{ fontWeight: 700 }}>
                  BK-{selectedBooking.id}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                }}
              >
                <div className="staff-form-group">
                  <label className="staff-form-label">Khách hàng</label>
                  <div className="staff-modal-value">
                    {selectedBooking.userName || '—'}
                  </div>
                </div>

                <div className="staff-form-group">
                  <label className="staff-form-label">Sân</label>
                  <div className="staff-modal-value">
                    {selectedBooking.courtName || '—'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                }}
              >
                <div className="staff-form-group">
                  <label className="staff-form-label">Bắt đầu</label>
                  <div className="staff-modal-value">
                    {formatDateTime(selectedBooking.startTime)}
                  </div>
                </div>

                <div className="staff-form-group">
                  <label className="staff-form-label">Kết thúc</label>
                  <div className="staff-modal-value">
                    {formatDateTime(selectedBooking.endTime)}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                }}
              >
                <div className="staff-form-group">
                  <label className="staff-form-label">Tổng tiền</label>
                  <div
                    className="infra-price"
                    style={{
                      fontSize: 18,
                      color: 'var(--infra-primary-dim)',
                    }}
                  >
                    {formatPrice(finalTotal)}
                  </div>
                </div>

                <div className="staff-form-group">
                  <label className="staff-form-label">Trạng thái</label>
                  <div>
                    <span
                      className={`status-tag ${
                        STATUS_CLASS[selectedBooking.status] || 'pending'
                      }`}
                    >
                      <span className="status-dot" />
                      {STATUS_LABELS[selectedBooking.status] ||
                        selectedBooking.status}
                    </span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                }}
              >
                <div className="staff-form-group">
                  <label className="staff-form-label">Check-in</label>
                  <div className="staff-modal-value">
                    {selectedBooking.checkinStatus
                      ? 'Đã check-in'
                      : 'Chưa check-in'}
                  </div>
                </div>

                <div className="staff-form-group">
                  <label className="staff-form-label">Check-out</label>
                  <div className="staff-modal-value">
                    {selectedBooking.checkoutStatus
                      ? 'Đã check-out'
                      : 'Chưa check-out'}
                  </div>
                </div>
              </div>

              {selectedBooking.note && (
                <div className="staff-form-group">
                  <label className="staff-form-label">Ghi chú</label>
                  <div className="infra-subtitle" style={{ fontSize: 13 }}>
                    {selectedBooking.note}
                  </div>
                </div>
              )}

              {selectedBooking.services && selectedBooking.services.length > 0 && (
                <div className="staff-form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="staff-form-label">Dịch vụ đã đặt</label>

                  <div
                    className="staff-modal-value"
                    style={{
                      display: 'flex',
                      gap: '6px',
                      flexWrap: 'wrap',
                      marginTop: '4px',
                    }}
                  >
                    {selectedBooking.services.map((svc, idx) => (
                      <span
                        key={idx}
                        style={{
                          background:
                            'var(--infra-surface-container-high, rgba(128,128,128,0.1))',
                          color: 'var(--infra-on-surface, inherit)',
                          border: '1px solid var(--infra-outline-variant, #ccc)',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: '13px',
                          fontWeight: 500,
                        }}
                      >
                        {svc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="staff-form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="staff-form-label">
                  Dịch vụ phát sinh trong quá trình sử dụng
                </label>

                {usageLoading ? (
                  <div className="infra-subtitle">
                    Đang tải dịch vụ phát sinh...
                  </div>
                ) : serviceUsages.length === 0 ? (
                  <div className="infra-subtitle">
                    Chưa có dịch vụ phát sinh.
                  </div>
                ) : (
                  <table className="staff-data-table" style={{ marginTop: 6 }}>
                    <thead>
                      <tr>
                        <th>Dịch vụ</th>
                        <th>Đơn giá</th>
                        <th>Số lượng</th>
                        <th>Thành tiền</th>
                        <th>Ghi chú</th>
                      </tr>
                    </thead>

                    <tbody>
                      {serviceUsages.map((usage) => (
                        <tr key={usage.id}>
                          <td>{usage.serviceName || '—'}</td>
                          <td>{formatPrice(usage.unitPrice)}</td>
                          <td>{usage.quantity || 0}</td>
                          <td>{formatPrice(usage.lineTotal)}</td>
                          <td>{usage.note || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <div style={{ marginTop: 10, fontSize: 13 }}>
                  <div className="infra-subtitle">
                    Tiền sân: {formatPrice(selectedBooking.totalPrice)}
                  </div>
                  <div className="infra-subtitle">
                    Dịch vụ phát sinh: {formatPrice(serviceUsageTotal)}
                  </div>
                  {Number(selectedBooking?.lateCheckoutPenalty) > 0 && (
                    <div style={{ color: '#e53935', fontWeight: 600 }}>
                      Tiền thuê thêm giờ ({selectedBooking.lateCheckoutMinutes} phút trễ):{' '}
                      {formatPrice(selectedBooking.lateCheckoutPenalty)}
                    </div>
                  )}
                  <div style={{ fontWeight: 700 }}>
                    Tổng cần thu tại checkout: {formatPrice(finalTotal)}
                  </div>
                  {selectedBooking.actualCheckoutTime && (
                    <div className="infra-subtitle" style={{ marginTop: 4 }}>
                      Checkout thực tế: {formatDateTime(selectedBooking.actualCheckoutTime)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="staff-modal-footer">
              {selectedBooking.status === 'CONFIRMED' &&
                !selectedBooking.checkoutStatus && (
                  <button
                    className="staff-btn staff-btn-primary"
                    onClick={() => handleDirectCheckout(selectedBooking)}
                    disabled={checkoutLoadingId === selectedBooking.id}
                  >
                    <CheckOutlined /> Xác nhận Checkout
                  </button>
                )}

              {selectedBooking.status === 'PENDING' && (
                <>
                  <button
                    className="staff-btn staff-btn-primary"
                    onClick={() => {
                      setShowDetailModal(false);
                      handleConfirm(selectedBooking.id);
                    }}
                  >
                    <CheckOutlined /> Xác nhận
                  </button>

                  <button
                    className="staff-btn staff-btn-danger"
                    onClick={() => {
                      setShowDetailModal(false);
                      handleCancel(selectedBooking.id);
                    }}
                  >
                    <CloseOutlined /> Hủy booking
                  </button>
                </>
              )}

              <button
                className="staff-btn staff-btn-secondary"
                onClick={() => setShowDetailModal(false)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StaffBookings;