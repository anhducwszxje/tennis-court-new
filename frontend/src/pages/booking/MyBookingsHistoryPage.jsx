import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Spin, Empty } from 'antd';
import useFetch from '../../hooks/useFetch';
import UserReviewSection from '../../components/review/UserReviewSection';
import './MyBookingsHistoryPage.css';

const MyHistoryBookingPage = () => {
  const navigate = useNavigate();

  const { data: bookingsData, loading, error } = useFetch('/bookings/user', {}, true);

  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [reviewedIds, setReviewedIds] = useState(new Set());

  useEffect(() => {
    if (bookingsData) {
      setBookings(bookingsData);
      setFilteredBookings(bookingsData);
    }
  }, [bookingsData]);

  useEffect(() => {
    let filtered = bookings;

    if (filter !== 'all') {
      filtered = filtered.filter(booking => booking.status === filter);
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

  const confirmCancelBooking = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setBookings(prev => prev.map(b =>
        b.id === selectedBooking.id ? { ...b, status: 'CANCELLED' } : b
      ));
      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (err) {
      console.error('Error cancelling booking:', err);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      PENDING:   { label: 'Chờ xác nhận', class: 'status-PENDING',   icon: '📅' },
      CONFIRMED: { label: 'Đã xác nhận',  class: 'status-CONFIRMED', icon: '✓'  },
      COMPLETED: { label: 'Hoàn thành',   class: 'status-COMPLETED', icon: '✓'  },
      CANCELLED: { label: 'Đã hủy',       class: 'status-CANCELLED', icon: '✕'  },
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
              Chờ xác nhận <span className="tab-count">{bookings.filter(b => b.status === 'PENDING').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'CONFIRMED' ? 'active' : ''}`} onClick={() => setFilter('CONFIRMED')}>
              Đã xác nhận <span className="tab-count">{bookings.filter(b => b.status === 'CONFIRMED').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'COMPLETED' ? 'active' : ''}`} onClick={() => setFilter('COMPLETED')}>
              Hoàn thành <span className="tab-count">{bookings.filter(b => b.status === 'COMPLETED').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'CANCELLED' ? 'active' : ''}`} onClick={() => setFilter('CANCELLED')}>
              Đã hủy <span className="tab-count">{bookings.filter(b => b.status === 'CANCELLED').length}</span>
            </button>
          </div>

          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8" strokeWidth="2"/>
              <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round"/>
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
                  booking.status !== 'CANCELLED';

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
                      {getStatusBadge(booking.status)}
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
                        {isUpcoming && (
                          <button
                            className="btn-action btn-cancel"
                            title="Hủy đặt sân"
                            onClick={() => handleCancelBooking(booking)}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path d="M18 6 6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                          </button>
                        )}
                        {booking.status === 'COMPLETED' && !reviewedIds.has(booking.id) && (
                          <button
                            className="btn-action btn-review"
                            title="Đánh giá"
                            onClick={() => setReviewBooking(booking)}
                          >
                            ⭐
                          </button>
                        )}
                        <button className="btn-action btn-view" title="Xem chi tiết">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2"/>
                            <circle cx="12" cy="12" r="3" strokeWidth="2"/>
                          </svg>
                        </button>
                      </div>
                    </div>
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
              <button className="btn-modal btn-cancel-confirm" onClick={confirmCancelBooking}>
                Xác nhận hủy
              </button>
              <button className="btn-modal btn-keep" onClick={() => setShowCancelModal(false)}>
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

