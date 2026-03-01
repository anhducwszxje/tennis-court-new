import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Spin, Empty } from 'antd';
import useFetch from '../../hooks/useFetch';
import './MyBookingsHistoryPage.css';

const MyHistoryBookingPage = () => {
  const navigate = useNavigate();

  // Fetch bookings from API - backend will get userId from authentication token
  const { data: bookingsData, loading, error } = useFetch(
    '/bookings/user', // Backend endpoint that uses auth token to get userId
    {},
    true // Always fetch when component mounts
  );
  console.log("loading:", loading);
  console.log("error:", error);
  console.log("bookingsData:", bookingsData);
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filter, setFilter] = useState('all'); // all, upcoming, past, cancelled
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Update bookings when data is fetched
  useEffect(() => {
    if (bookingsData) {
      setBookings(bookingsData);
      setFilteredBookings(bookingsData);
    }
  }, [bookingsData]);

  // Filter bookings
  useEffect(() => {
    let filtered = bookings;

    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter(booking => booking.status === filter);
    }

    // Filter by search query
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
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update booking status
      setBookings(prev => prev.map(booking =>
        booking.id === selectedBooking.id
          ? { ...booking, status: 'CANCELLED' }
          : booking
          
      ));
      

      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (error) {
      console.error('Error cancelling booking:', error);
    }
  };
  
  {filteredBookings.map((booking) => {

    const isUpcoming =
      new Date(booking.startTime) > new Date() &&
      booking.status !== 'CANCELLED';

    return (
      <div key={booking.id}>
        {isUpcoming && <button>Cancel</button>}
      </div>
    );
  })}

  const getStatusBadge = (status) => {
    const statusConfig = {
      PENDING: { label: 'PENDING', class: 'status-PENDING', icon: '📅' },
      COMPLETED: { label: 'COMPLETED', class: 'status-COMPLETED', icon: '✓' },
      CANCELLED: { label: 'CANCELLED', class: 'status-CANCELLED', icon: '✕' },
      CONFIRMED : {label: "CONFIRMED", class: 'status-CONFIRMED', icon: '✓'}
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
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const handleGoBack = () => {
    navigate('/');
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
          <Empty 
            description={
              error.status === 401 
                ? "Vui lòng đăng nhập để xem lịch sử đặt sân"
                : "Không thể tải lịch sử đặt sân"
            } 
          />
          <Button 
            type="primary" 
            onClick={() => error.status === 401 ? navigate('/login') : handleGoBack()} 
            style={{ marginTop: 20 }}
          >
            {error.status === 401 ? 'Đăng nhập' : 'Quay lại trang chủ'}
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
            <h1 className="page-title">My Bookings</h1>
            <p className="page-subtitle">Track and manage all your court reservations</p>
          </div>
          <button className="btn-new-booking" onClick={() => window.location.href = '/courts'}>
            <span>+ New Booking</span>
          </button>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="filters-section">
        <div className="filters-container">
          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All Bookings
              <span className="tab-count">{bookings.length}</span>
            </button>
            <button
              className={`filter-tab ${filter === 'PENDING' ? 'active' : ''}`}
              onClick={() => setFilter('PENDING')}
            >
              Upcoming
              <span className="tab-count">
                {bookings.filter(b => b.status === 'PENDING').length}
              </span>
            </button>
            <button
              className={`filter-tab ${filter === 'CONFIRMED' ? 'active' : ''}`}
              onClick={() => setFilter('CONFIRMED')}
            >
              CONFIRMED
              <span className="tab-count">
                {bookings.filter(b => b.status === 'CONFIRMED').length}
              </span>
            </button>
            <button
              className={`filter-tab ${filter === 'COMPLETED' ? 'active' : ''}`}
              onClick={() => setFilter('COMPLETED')}
            >
              COMPLETED
              <span className="tab-count">
                {bookings.filter(b => b.status === 'COMPLETED').length}
              </span>
            </button>
            <button
              className={`filter-tab ${filter === 'CANCELLED' ? 'active' : ''}`}
              onClick={() => setFilter('CANCELLED')}
            >
              CANCELLED
              <span className="tab-count">
                {bookings.filter(b => b.status === 'CANCELLED').length}
              </span>
            </button>
          </div>

          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8" strokeWidth="2"/>
              <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              placeholder="Search by booking ID, court, or name..."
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
          {loading ? (
            <div className="loading-state">
              <div className="spinner-large"></div>
              <p>Loading your bookings...</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3 className="empty-title">No bookings found</h3>
              <p className="empty-description">
                {searchQuery
                  ? 'Try adjusting your search criteria'
                  : 'You haven\'t made any bookings yet. Start by booking a court!'}
              </p>
              <button className="btn-primary" onClick={() => window.location.href = '/booking'}>
                Make Your First Booking
              </button>
            </div>
          ) : (
            <div className="bookings-grid">
              {filteredBookings.map((booking, index) => (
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
                        <span className="info-label">Date</span>
                        <span className="info-value">
                          {new Date(booking.startTime).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>

                      <div className="info-item">
                        <span className="info-label">Time</span>
                        <span className="info-value">
                          {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {' - '}
                          {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="info-item">
                        <span className="info-label">Duration</span>
                        <span className="info-value">{(
                          (new Date(booking.endTime) - new Date(booking.startTime))
                          / (1000 * 60 * 60)
                        ).toFixed(1)}h</span>
                      </div>

                      <div className="info-item">
                        <span className="info-label">People</span>
                        <span className="info-value">{booking.numberOfPeople}</span>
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
                      <span className="price-label">Total</span>
                      <span className="price-value">{formatCurrency(booking.totalPrice)}</span>
                    </div>

                    <div className="card-actions">
                      {isUpcoming && (
                        <>
                          <button className="btn-action btn-edit">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" strokeWidth="2" strokeLinecap="round"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                          <button
                            className="btn-action btn-cancel"
                            onClick={() => handleCancelBooking(booking)}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path d="M18 6 6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                          </button>
                        </>
                      )}
                      <button className="btn-action btn-view">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2"/>
                          <circle cx="12" cy="12" r="3" strokeWidth="2"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
          <div className="modal-content cancel-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon warning">⚠️</div>
            <h2 className="modal-title">Cancel Booking?</h2>
            <p className="modal-description">
              Are you sure you want to cancel this booking for <strong>{selectedBooking?.courtName}</strong> on{' '}
              <strong>{new Date(selectedBooking?.startTime).toLocaleDateString()}</strong>?
            </p>
            <p className="modal-warning">
              This action cannot be undone. Refund policies may apply.
            </p>
            <div className="modal-actions">
              <button
                className="btn-modal btn-cancel-confirm"
                onClick={confirmCancelBooking}
              >
                Yes, Cancel Booking
              </button>
              <button
                className="btn-modal btn-keep"
                onClick={() => setShowCancelModal(false)}
              >
                Keep Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyHistoryBookingPage;
