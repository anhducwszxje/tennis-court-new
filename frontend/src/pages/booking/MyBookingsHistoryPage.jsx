import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Spin, Empty, message } from "antd";
import { EditOutlined } from "@ant-design/icons";
import useFetch from "../../hooks/useFetch";
import UserReviewSection from "../../components/review/UserReviewSection";
import paymentAPI from "../../services/paymentAPI";
import { cancelBooking as cancelBookingApi } from "../../services/bookingAPI";
import reviewAPI from "../../services/reviewAPI";
import "./MyBookingsHistoryPage.css";

const MyHistoryBookingPage = () => {
  const navigate = useNavigate();

  const {
    data: bookingsData,
    loading,
    error,
  } = useFetch("/bookings/user", {}, true);

  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailBooking, setDetailBooking] = useState(null);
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
      loadReviewedBookingIds(bookingsData);
    }
  }, [bookingsData]);

  const loadReviewedBookingIds = async (bookingList) => {
    if (!Array.isArray(bookingList) || bookingList.length === 0) {
      setReviewedIds(new Set());
      return;
    }

    try {
      const bookingIds = new Set(bookingList.map((b) => Number(b.id)));
      const res = await reviewAPI.getAll({
        meta: { suppressGlobalError: true },
      });
      const reviewed = (res?.result || [])
        .map((review) => Number(review?.bookingId))
        .filter((bookingId) => bookingIds.has(bookingId));

      setReviewedIds(new Set(reviewed));
    } catch (err) {
      setReviewedIds(new Set());
    }
  };

  useEffect(() => {
    let filtered = bookings;

    if (filter !== 'all') {
      filtered = filtered.filter((booking) => getDisplayStatus(booking) === filter);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (booking) =>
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
    setDetailBooking(booking);
    if (!paymentMetaByBookingId[booking.id]) {
      loadBookingPaymentMeta(booking.id, booking.totalPrice);
    }
  };

  const loadBookingPaymentMeta = async (bookingId, totalPrice) => {
    try {
      const res = await paymentAPI.getByBookingId(Number(bookingId));
      const payments = res?.result || res || [];

      const paidAmount = Array.isArray(payments)
        ? payments
            .filter((p) => p?.status === 'DEPOSITED' || p?.status === 'PAID')
            .reduce((sum, p) => sum + Number(p?.amount || 0), 0)
        : 0;

      const remainingAmount = Math.max(Number(totalPrice || 0) - paidAmount, 0);

      setPaymentMetaByBookingId((prev) => ({
        ...prev,
        [bookingId]: {
          paidAmount,
          remainingAmount,
        },
      }));
    } catch (e) {
      setPaymentMetaByBookingId((prev) => ({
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
      const checkoutRes = await paymentAPI.createVNPayCheckout(
        Number(booking.id),
        paymentType,
      );
      const paymentUrl = checkoutRes?.result?.paymentUrl;

      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }

      navigate(`/payment/${booking.id}?paymentType=${paymentType}`);
    } catch (err) {
      message.error(err?.message || "Không thể khởi tạo thanh toán VNPay");
    } finally {
      setPaymentLoadingType(null);
    }
  };

  const confirmCancelBooking = async () => {
    if (!selectedBooking?.id) return;

    try {
      setCancelLoading(true);
      const updatedBooking = await cancelBookingApi(selectedBooking.id);

      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== selectedBooking.id) return b;
          return {
            ...b,
            ...updatedBooking,
            status: updatedBooking?.status || 'CANCELLED',
            displayStatus: updatedBooking?.displayStatus || 'CANCELLED',
            allowPayment: false,
          };
        })
      );

      if (detailBooking?.id === selectedBooking.id) {
        setDetailBooking((prev) =>
          prev
            ? {
                ...prev,
                ...updatedBooking,
                status: updatedBooking?.status || 'CANCELLED',
                displayStatus: updatedBooking?.displayStatus || 'CANCELLED',
                allowPayment: false,
              }
            : prev
        );
      }

      message.success(`Đã hủy đơn đặt sân #${selectedBooking.id}`);
      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (err) {
      console.error("Error cancelling booking:", err);
      message.error(err?.message || "Không thể hủy đơn đặt sân này");
    } finally {
      setCancelLoading(false);
    }
  };

  const getDisplayStatus = (booking) => {
    return booking?.displayStatus || booking?.status || "PENDING";
  };

  const getBookingStatusBadge = (booking) => {
    const status = booking?.status || 'PENDING';

    const statusConfig = {
      PENDING: { label: 'Chờ xác nhận', class: 'status-pending', icon: '📅' },
      CONFIRMED: { label: 'Đã xác nhận', class: 'status-confirmed', icon: '✅' },
      COMPLETED: { label: 'Hoàn tất', class: 'status-completed', icon: '🏁' },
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

  const getPaymentStatusBadge = (booking) => {
    const status = getDisplayStatus(booking);

    const statusConfig = {
      PENDING: { label: 'Chưa thanh toán', class: 'payment-pending', icon: '💸' },
      DEPOSITED: { label: 'Đã đặt cọc', class: 'payment-deposited', icon: '💳' },
      PAID: { label: 'Đã thanh toán', class: 'payment-paid', icon: '💰' },
      COMPLETED: { label: 'Hoàn tất', class: 'payment-paid', icon: '✔' },
      CANCELLED: { label: 'Đã hủy', class: 'payment-cancelled', icon: '✕' },
    };

    const config = statusConfig[status] || statusConfig.PENDING;

    return (
      <span className={`status-badge ${config.class}`}>
        <span className="status-icon">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  const getCheckinBadge = (booking) => {
    return booking?.checkinStatus ? (
      <span className="mini-status-badge mini-success">Đã check-in</span>
    ) : (
      <span className="mini-status-badge mini-muted">Chưa check-in</span>
    );
  };

  const getCheckoutBadge = (booking) => {
    return booking?.checkoutStatus ? (
      <span className="mini-status-badge mini-success">Đã check-out</span>
    ) : (
      <span className="mini-status-badge mini-muted">Chưa check-out</span>
    );
  };

  const canReviewBooking = (booking) => {
    return (
      booking?.status === 'COMPLETED' &&
      booking?.checkoutStatus === true &&
      !reviewedIds.has(booking.id)
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="history-page">
        <div className="loading-container">
          <Spin size="large" />
          <p style={{ color: "var(--text-secondary)", marginTop: 16 }}>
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
          <Button
            type="primary"
            onClick={() => navigate("/")}
            style={{ marginTop: 20 }}
          >
            Quay lại trang chủ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      <section className="history-header">
        <div className="header-content">
          <div className="header-text">
            <h1 className="page-title">Lịch sử đặt sân</h1>
            <p className="page-subtitle">
              Quản lý tất cả các lịch đặt sân của bạn
            </p>
          </div>
          <button
            className="btn-new-booking"
            onClick={() => navigate("/courts")}
          >
            <span>+ Đặt sân mới</span>
          </button>
        </div>
      </section>

      <section className="filters-section">
        <div className="filters-container">
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              Tất cả <span className="tab-count">{bookings.length}</span>
            </button>
            <button className={`filter-tab ${filter === 'PENDING' ? 'active' : ''}`} onClick={() => setFilter('PENDING')}>
              Chờ xác nhận <span className="tab-count">{bookings.filter((b) => getDisplayStatus(b) === 'PENDING').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'DEPOSITED' ? 'active' : ''}`} onClick={() => setFilter('DEPOSITED')}>
              Đã đặt cọc <span className="tab-count">{bookings.filter((b) => getDisplayStatus(b) === 'DEPOSITED').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'PAID' ? 'active' : ''}`} onClick={() => setFilter('PAID')}>
              Đã thanh toán <span className="tab-count">{bookings.filter((b) => getDisplayStatus(b) === 'PAID').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'COMPLETED' ? 'active' : ''}`} onClick={() => setFilter('COMPLETED')}>
              Hoàn thành <span className="tab-count">{bookings.filter((b) => getDisplayStatus(b) === 'COMPLETED').length}</span>
            </button>
            <button className={`filter-tab ${filter === 'CANCELLED' ? 'active' : ''}`} onClick={() => setFilter('CANCELLED')}>
              Đã hủy <span className="tab-count">{bookings.filter((b) => getDisplayStatus(b) === 'CANCELLED').length}</span>
            </button>
          </div>

          <div className="search-box">
            <svg
              className="search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="8" strokeWidth="2" />
              <path
                d="m21 21-4.35-4.35"
                strokeWidth="2"
                strokeLinecap="round"
              />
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

      <section className="bookings-section">
        <div className="bookings-container">
          {filteredBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3 className="empty-title">Không có lịch đặt sân</h3>
              <p className="empty-description">
                {searchQuery
                  ? "Thử tìm kiếm với từ khóa khác"
                  : "Bạn chưa có lịch đặt sân nào. Hãy đặt sân ngay!"}
              </p>
              <button
                className="btn-primary"
                onClick={() => navigate("/courts")}
              >
                Đặt sân ngay
              </button>
            </div>
          ) : (
            <div className="bookings-grid">
              {filteredBookings.map((booking, index) => {
                const isUpcoming =
                  new Date(booking.startTime) > new Date() &&
                  getDisplayStatus(booking) !== 'CANCELLED';

                const canCancelByTime =
                  new Date(booking.startTime) > new Date(Date.now() + 24 * 60 * 60 * 1000);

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
                      {/* {getBookingStatusBadge(booking)} */}
                    </div>

                    <div className="card-body">
                      <div className="status-separate-row">
                        <div className="status-block">
                          <span className="status-block-label">Trạng thái đơn đặt</span>
                          {getBookingStatusBadge(booking)}
                        </div>

                        <div className="status-block">
                          <span className="status-block-label">Trạng thái thanh toán</span>
                          {getPaymentStatusBadge(booking)}
                        </div>
                      </div>

                      <div className="check-row">
                        {getCheckinBadge(booking)}
                        {getCheckoutBadge(booking)}
                      </div>

                      {/* <div className="info-grid">
                        <div className="info-item">
                          <span className="info-label">Ngày</span>
                          <span className="info-value">
                            {new Date(booking.startTime).toLocaleDateString('vi-VN', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Giờ</span>
                          <span className="info-value">
                            {new Date(booking.startTime).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                            {' - '}
                            {new Date(booking.endTime).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Thời lượng</span>
                          <span className="info-value">
                            {(
                              (new Date(booking.endTime) - new Date(booking.startTime)) /
                              (1000 * 60 * 60)
                            ).toFixed(1)}{' '}
                            giờ
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Người đặt</span>
                          <span className="info-value">{booking.userName || '--'}</span>
                        </div>
                      </div> */}

                      {(booking.note || booking.notes) && (
                        <div className="booking-notes">
                          <span className="notes-icon">📝</span>
                          <span className="notes-text">{booking.note || booking.notes}</span>
                        </div>
                      )}
                    </div>

                    <div className="card-footer">
                      <div className="price-info">
                        <span className="price-label">Tổng tiền</span>
                        <span className="price-value">
                          {formatCurrency(booking.totalPrice)}
                        </span>
                      </div>

                      <div className="card-actions">
                        {isUpcoming && canCancelByTime && (
                          <button
                            className="btn-action btn-cancel"
                            title="Hủy đặt sân"
                            onClick={() => handleCancelBooking(booking)}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                            >
                              <path
                                d="M18 6 6 18M6 6l12 12"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            </svg>
                          </button>
                        )}

                        {canReviewBooking(booking) && (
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
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                          >
                            <path
                              d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                              strokeWidth="2"
                            />
                            <circle cx="12" cy="12" r="3" strokeWidth="2" />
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

      {showCancelModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCancelModal(false)}
        >
          <div
            className="modal-content cancel-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-icon warning">⚠️</div>
            <h2 className="modal-title">Xác nhận hủy đặt sân?</h2>
            <p className="modal-description">
              Bạn có chắc muốn hủy đặt sân{" "}
              <strong>{selectedBooking?.courtName}</strong> vào ngày{" "}
              <strong>
                {new Date(selectedBooking?.startTime).toLocaleDateString(
                  "vi-VN",
                )}
              </strong>
              ?
            </p>
            <p className="modal-warning">Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button
                className="btn-modal btn-cancel-confirm"
                onClick={confirmCancelBooking}
                disabled={cancelLoading}
              >
                {cancelLoading ? "Đang hủy..." : "Xác nhận hủy"}
              </button>
              <button
                className="btn-modal btn-keep"
                onClick={() => setShowCancelModal(false)}
                disabled={cancelLoading}
              >
                Giữ lại
              </button>
            </div>
          </div>
        </div>
      )}

      {detailBooking && (
        <div className="modal-overlay" onClick={() => setDetailBooking(null)}>
          <div
            className="modal-content booking-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="detail-modal-header">
              <div>
                <h2 className="modal-title detail-modal-title">Chi tiết đặt sân</h2>
                <p className="detail-booking-code">Mã đặt sân: #{detailBooking.id}</p>
              </div>
              <button className="detail-close-btn" onClick={() => setDetailBooking(null)}>
                ×
              </button>
            </div>

            <div className="detail-status-dual">
              <div className="detail-status-card">
                <span className="detail-section-label">Trạng thái đơn đặt</span>
                {getBookingStatusBadge(detailBooking)}
              </div>
              <div className="detail-status-card">
                <span className="detail-section-label">Trạng thái thanh toán</span>
                {getPaymentStatusBadge(detailBooking)}
              </div>
            </div>

            <div className="detail-check-row">
              {getCheckinBadge(detailBooking)}
              {getCheckoutBadge(detailBooking)}
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Sân</span>
                <span className="detail-value">{detailBooking.courtName || '--'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Người đặt</span>
                <span className="detail-value">{detailBooking.userName || '--'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Bắt đầu</span>
                <span className="detail-value">{new Date(detailBooking.startTime).toLocaleString('vi-VN')}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Kết thúc</span>
                <span className="detail-value">{new Date(detailBooking.endTime).toLocaleString('vi-VN')}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Thời lượng</span>
                <span className="detail-value">
                  {(
                    (new Date(detailBooking.endTime) - new Date(detailBooking.startTime)) /
                    (1000 * 60 * 60)
                  ).toFixed(1)} giờ
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Tổng tiền</span>
                <span className="detail-value">{formatCurrency(detailBooking.totalPrice)}</span>
              </div>
              {(detailBooking.services && detailBooking.services.length > 0) && (
                <div className="detail-item" style={{ gridColumn: "1 / -1", marginTop: "8px" }}>
                  <span className="detail-label">Dịch vụ đã đặt</span>
                  <span className="detail-value">
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" }}>
                      {detailBooking.services.map((svc, idx) => (
                        <span key={idx} style={{ 
                          background: "var(--infra-surface-container-high, rgba(128,128,128,0.1))", 
                          color: "var(--infra-on-surface, inherit)", 
                          border: "1px solid var(--infra-outline-variant, #ccc)", 
                          padding: "4px 10px", 
                          borderRadius: "4px", 
                          fontSize: "13px",
                          fontWeight: 500
                        }}>
                          {svc}
                        </span>
                      ))}
                    </div>
                  </span>
                </div>
              )}
            </div>

            {(detailBooking.note || detailBooking.notes) && (
              <p className="detail-note">Ghi chú: {detailBooking.note || detailBooking.notes}</p>
            )}

            {getDisplayStatus(detailBooking) === 'DEPOSITED' && (
              <div className="detail-remaining-box">
                <span className="detail-remaining-label">Số tiền còn lại:</span>
                <span className="detail-remaining-value">
                  {formatCurrency(paymentMetaByBookingId[detailBooking.id]?.remainingAmount ?? Number(detailBooking.totalPrice || 0) * 0.5)}
                </span>
              </div>
            )}

            {!!detailBooking.allowPayment && (
              <div className="detail-pay-box">
                <p className="detail-pay-title">Thanh toán cho lịch đặt sân này</p>
                <div className="detail-pay-actions">
                  {getDisplayStatus(detailBooking) === 'PENDING' && (
                    <button
                      className="btn-modal btn-pay-deposit"
                      onClick={() => handlePayFromDetail(detailBooking, 'DEPOSIT')}
                      disabled={!!paymentLoadingType}
                    >
                      {paymentLoadingType === 'DEPOSIT' ? 'Đang tạo link...' : 'Đặt cọc 50%'}
                    </button>
                  )}

                  <button
                    className="btn-modal btn-pay-full"
                    onClick={() => handlePayFromDetail(detailBooking, 'FULL_PAYMENT')}
                    disabled={!!paymentLoadingType}
                  >
                    {paymentLoadingType === 'FULL_PAYMENT' ? 'Đang tạo link...' : 'Thanh toán toàn bộ'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {reviewBooking && (
        <div className="modal-overlay" onClick={() => setReviewBooking(null)}>
          <div
            className="modal-content review-modal-wrap"
            onClick={(e) => e.stopPropagation()}
          >
            <UserReviewSection
              bookingId={reviewBooking.id}
              courtId={reviewBooking.courtId}
              courtName={reviewBooking.courtName}
              onReviewSubmit={() => {
                setReviewedIds((prev) => new Set([...prev, reviewBooking.id]));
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
