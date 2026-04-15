import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Spin, Empty, message } from 'antd';
import useFetch from '../../hooks/useFetch';
import UserReviewSection from '../../components/review/UserReviewSection';
import paymentAPI from '../../services/paymentAPI';
import { cancelBooking as cancelBookingApi } from '../../services/bookingAPI';
import './MyBookingsHistoryPage.css';

const MyHistoryBookingPage = () => {
  const navigate = useNavigate();

  const { data: bookingsData, loading, error } = useFetch('/bookings/user', {}, true);

  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [expandedBookingId, setExpandedBookingId] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [reviewedIds, setReviewedIds] = useState(new Set());
  const [paymentLoadingType, setPaymentLoadingType] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [paymentMetaByBookingId, setPaymentMetaByBookingId] = useState({});

  useEffect(() => {
    if (bookingsData) {
      setBookings(bookingsData);
      setFilteredBookings(bookingsData);
    }
  }, [bookingsData]);

  useEffect(() => {
    let filtered = bookings;

    if (filter !== 'all') {
      filtered = filtered.filter(booking => getDisplayStatus(booking) === filter);
    }

    if (searchQuery) {
      filtered = filtered.filter(booking =>
        booking.id?.toString().includes(searchQuery) ||
        booking.courtName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.userName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredBookings(filtered);
  }, [filter, searchQuery, bookings]);

  const handleCancelBooking = (booking) => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
  };

  const handleViewBookingDetail = (booking) => {
    setExpandedBookingId(prev => {
      const next = prev === booking.id ? null : booking.id;
      if (next && !paymentMetaByBookingId[booking.id]) {
        loadBookingPaymentMeta(booking.id, booking.totalPrice);
      }
      return next;
    });
  };

  const loadBookingPaymentMeta = async (bookingId, totalPrice) => {
    try {
      const res = await paymentAPI.getByBookingId(Number(bookingId));
      const payments = res?.result || res || [];

      const paidAmount = Array.isArray(payments)
        ? payments
          .filter(p => p?.status === 'DEPOSITED' || p?.status === 'PAID')
          .reduce((sum, p) => sum + Number(p?.amount || 0), 0)
        : 0;

      const remainingAmount = Math.max(Number(totalPrice || 0) - paidAmount, 0);

      setPaymentMetaByBookingId(prev => ({
        ...prev,
        [bookingId]: {
          paidAmount,
          remainingAmount,
        },
      }));
    } catch (e) {
      setPaymentMetaByBookingId(prev => ({
        ...prev,
        [bookingId]: {
          paidAmount: Number(totalPrice || 0) * 0.5,
          remainingAmount: Number(totalPrice || 0) * 0.5,
        },
      }));
    }
  };

  const handlePayFromDetail = async (booking, paymentType) => {
    if (!booking?.id) return;

    try {
      setPaymentLoadingType(paymentType);
      const checkoutRes = await paymentAPI.createVNPayCheckout(Number(booking.id), paymentType);
      const paymentUrl = checkoutRes?.result?.paymentUrl;

      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }

      navigate(`/payment/${booking.id}?paymentType=${paymentType}`);
    } catch (err) {
      message.error(err?.message || 'Không thể khởi tạo thanh toán VNPay');
    } finally {
      setPaymentLoadingType(null);
    }
  };

  const confirmCancelBooking = async () => {
    if (!selectedBooking?.id) return;

    try {
      setCancelLoading(true);
      const updatedBooking = await cancelBookingApi(selectedBooking.id);

      setBookings(prev => prev.map(b => {
        if (b.id !== selectedBooking.id) return b;
        return {
          ...b,
          ...updatedBooking,
          status: updatedBooking?.status || 'CANCELLED',
          displayStatus: updatedBooking?.displayStatus || 'CANCELLED',
          allowPayment: false,
        };
      }));

      message.success(`Đã hủy đơn đặt sân #${selectedBooking.id}`);
      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (err) {
      console.error('Error cancelling booking:', err);
      message.error(err?.message || 'Không thể hủy đơn đặt sân này');
    } finally {
      setCancelLoading(false);
    }
  };

  const getDisplayStatus = (booking) => {
    return booking?.displayStatus || booking?.status || 'PENDING';
  };

  const getStatusBadge = (booking) => {
    const status = getDisplayStatus(booking);
    const statusConfig = {
      PENDING: { label: 'Chờ xác nhận', class: 'status-pending', icon: '📅' },
      DEPOSITED: { label: 'Đã đặt cọc', class: 'status-confirmed', icon: '💳' },
      PAID: { label: 'Đã thanh toán', class: 'status-completed', icon: '✓' },
      COMPLETED: { label: 'Hoàn thành', class: 'status-completed', icon: '🏁' },
      CANCELLED: { label: 'Đã hủy', class: 'status-cancelled', icon: '✕' },
    };
    const config = statusConfig[status] || statusConfig.PENDING;
    return (
      <span className={`status-badge ${config.class}`}>
        <span className="status-icon">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  if (loading) {
    return (
      <div className="history-page">
        <div className="loading-container">
          <Spin size="large" />
          <p style={{ color: 'var(--text-secondary)', marginTop: 16 }}>
            Đang tải lịch sử đặt sân...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-page">
        <div className="error-container">
          <Empty description="Không thể tải lịch sử đặt sân" />
          <Button type="primary" onClick={() => navigate('/')} style={{ marginTop: 20 }}>
            Quay lại trang chủ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      {/* Header */}
      <section className="history-header">
        <div className="header-content">
          <div className="header-text">
            <h1 className="page-title">Lịch sử đặt sân</h1>
            <p className="page-subtitle">Quản lý tất cả các lịch đặt sân của bạn</p>
          </div>
          <button className="btn-new-booking" onClick={() => navigate('/courts')}>
            <span>+ Đặt sân mới</span>
          </button>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="filters-section">
        <div className="filters-container">
          <div className="filter-tabs">
            <button className={`filter-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              Tất cả <span className="tab-count">{bookings.length}</span>
            </button>
            <button className={`filter-tab ${filter === 'PENDING' ? 'active' : ''}`} onClick={() => setFilter('PENDING')}>
              Chờ xác nhận <span className="tab-count">{bookings.filter(b => getDisplayStatus(b) === 'PENDING').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'DEPOSITED' ? 'active' : ''}`} onClick={() => setFilter('DEPOSITED')}>
              Đã đặt cọc <span className="tab-count">{bookings.filter(b => getDisplayStatus(b) === 'DEPOSITED').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'PAID' ? 'active' : ''}`} onClick={() => setFilter('PAID')}>
              Đã thanh toán <span className="tab-count">{bookings.filter(b => getDisplayStatus(b) === 'PAID').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'COMPLETED' ? 'active' : ''}`} onClick={() => setFilter('COMPLETED')}>
              Hoàn thành <span className="tab-count">{bookings.filter(b => getDisplayStatus(b) === 'COMPLETED').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'CANCELLED' ? 'active' : ''}`} onClick={() => setFilter('CANCELLED')}>
              Đã hủy <span className="tab-count">{bookings.filter(b => getDisplayStatus(b) === 'CANCELLED').length}</span>
            </button>
          </div>

          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8" strokeWidth="2" />
              <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Tìm theo mã đặt sân, tên sân..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </section>

      {/* Bookings List */}
      <section className="bookings-section">
        <div className="bookings-container">
          {filteredBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3 className="empty-title">Không có lịch đặt sân</h3>
              <p className="empty-description">
                {searchQuery
                  ? 'Thử tìm kiếm với từ khóa khác'
                  : 'Bạn chưa có lịch đặt sân nào. Hãy đặt sân ngay!'}
              </p>
              <button className="btn-primary" onClick={() => navigate('/courts')}>
                Đặt sân ngay
              </button>
            </div>
          ) : (
            <div className="bookings-grid">
              {filteredBookings.map((booking, index) => {
                const isUpcoming =
                  new Date(booking.startTime) > new Date() &&
                  getDisplayStatus(booking) !== 'CANCELLED';
                const canCancelByTime = new Date(booking.startTime) > new Date(Date.now() + 24 * 60 * 60 * 1000);
                const isExpanded = expandedBookingId === booking.id;
                const displayStatus = getDisplayStatus(booking);
                const canPay = !!booking.allowPayment;
                const paymentMeta = paymentMetaByBookingId[booking.id];
                const fallbackRemain = Math.max(Number(booking.totalPrice || 0) * 0.5, 0);
                const remainingAmount = paymentMeta?.remainingAmount ?? fallbackRemain;

                return (
                  <div
                    key={booking.id}
                    className="booking-card"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="card-header">
                      <div className="court-info">
                        <div>
                          <h3 className="court-name">{booking.courtName}</h3>
                          <span className="booking-id">#{booking.id}</span>
                        </div>
                      </div>
                      {getStatusBadge(booking)}
                    </div>

                    <div className="card-body">
                      <div className="info-grid">
                        <div className="info-item">
                          <span className="info-label">Ngày</span>
                          <span className="info-value">
                            {new Date(booking.startTime).toLocaleDateString('vi-VN', {
                              weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                            })}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Giờ</span>
                          <span className="info-value">
                            {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {' - '}
                            {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Thời lượng</span>
                          <span className="info-value">
                            {((new Date(booking.endTime) - new Date(booking.startTime)) / (1000 * 60 * 60)).toFixed(1)} giờ
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Số người</span>
                          <span className="info-value">{booking.numberOfPeople ?? '-'}</span>
                        </div>
                      </div>

                      {booking.notes && (
                        <div className="booking-notes">
                          <span className="notes-icon">📝</span>
                          <span className="notes-text">{booking.notes}</span>
                        </div>
                      )}
                    </div>

                    <div className="card-footer">
                      <div className="price-info">
                        <span className="price-label">Tổng tiền</span>
                        <span className="price-value">{formatCurrency(booking.totalPrice)}</span>
                      </div>
                      <div className="card-actions">
                        {isUpcoming && canCancelByTime && (
                          <button
                            className="btn-action btn-cancel"
                            title="Hủy đặt sân"
                            onClick={() => handleCancelBooking(booking)}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path d="M18 6 6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          </button>
                        )}
                        {displayStatus === 'COMPLETED' && !reviewedIds.has(booking.id) && (
                          <button
                            className="btn-action btn-review"
                            title="Đánh giá"
                            onClick={() => setReviewBooking(booking)}
                          >
                            ⭐
                          </button>
                        )}
                        <button
                          className="btn-action btn-view"
                          title="Xem chi tiết"
                          onClick={() => handleViewBookingDetail(booking)}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" />
                            <circle cx="12" cy="12" r="3" strokeWidth="2" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="inline-detail-panel">
                        <h4 className="inline-detail-title">Chi tiết đặt sân</h4>
                        <div className="detail-grid">
                          <div className="detail-item">
                            <span className="detail-label">Sân</span>
                            <span className="detail-value">{booking.courtName || '--'}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">Trạng thái</span>
                            <span className="detail-value">{getStatusBadge(booking)}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">Bắt đầu</span>
                            <span className="detail-value">{new Date(booking.startTime).toLocaleString('vi-VN')}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">Kết thúc</span>
                            <span className="detail-value">{new Date(booking.endTime).toLocaleString('vi-VN')}</span>
                          </div>
                        </div>

                        {(booking.note || booking.notes) && (
                          <p className="detail-note">Ghi chú: {booking.note || booking.notes}</p>
                        )}

                        {displayStatus === 'DEPOSITED' && (
                          <div className="detail-remaining-box">
                            <span className="detail-remaining-label">Số tiền còn lại:</span>
                            <span className="detail-remaining-value">{formatCurrency(remainingAmount)}</span>
                          </div>
                        )}

                        {canPay && (
                          <div className="detail-pay-box">
                            <p className="detail-pay-title">Thanh toán cho lịch đặt sân này</p>
                            <div className="detail-pay-actions">
                              {displayStatus === 'PENDING' && (
                                <button
                                  className="btn-modal btn-pay-deposit"
                                  onClick={() => handlePayFromDetail(booking, 'DEPOSIT')}
                                  disabled={!!paymentLoadingType}
                                >
                                  {paymentLoadingType === 'DEPOSIT' ? 'Đang tạo link...' : 'Đặt cọc 50%'}
                                </button>
                              )}
                              <button
                                className="btn-modal btn-pay-full"
                                onClick={() => handlePayFromDetail(booking, 'FULL_PAYMENT')}
                                disabled={!!paymentLoadingType}
                              >
                                {paymentLoadingType === 'FULL_PAYMENT' ? 'Đang tạo link...' : 'Thanh toán toàn bộ'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
          <div className="modal-content cancel-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon warning">⚠️</div>
            <h2 className="modal-title">Xác nhận hủy đặt sân?</h2>
            <p className="modal-description">
              Bạn có chắc muốn hủy đặt sân <strong>{selectedBooking?.courtName}</strong> vào ngày{' '}
              <strong>{new Date(selectedBooking?.startTime).toLocaleDateString('vi-VN')}</strong>?
            </p>
            <p className="modal-warning">Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-modal btn-cancel-confirm" onClick={confirmCancelBooking} disabled={cancelLoading}>
                {cancelLoading ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
              <button className="btn-modal btn-keep" onClick={() => setShowCancelModal(false)} disabled={cancelLoading}>
                Giữ lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewBooking && (
        <div className="modal-overlay" onClick={() => setReviewBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480, padding: 0, background: 'transparent', border: 'none', boxShadow: 'none' }}>
            <UserReviewSection
              bookingId={reviewBooking.id}
              courtId={reviewBooking.courtId}
              courtName={reviewBooking.courtName}
              onReviewSubmit={() => {
                setReviewedIds(prev => new Set([...prev, reviewBooking.id]));
                setTimeout(() => setReviewBooking(null), 1500);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MyHistoryBookingPage;

