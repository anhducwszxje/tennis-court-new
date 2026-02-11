import React, { useState, useEffect } from 'react';
import './MyBookingsHistoryPage.css';

const MyHistoryBookingPage = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, upcoming, past, cancelled
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Mock data - Replace with actual API call
  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const mockBookings = [
          {
            id: 'BK-2026-001',
            courtType: 'tennis',
            courtName: 'Tennis Court',
            date: '2026-02-15',
            timeSlot: '14:00',
            duration: '2',
            numberOfPeople: '4',
            status: 'upcoming',
            fullName: 'Nguyen Van A',
            email: 'nguyenvana@email.com',
            phone: '+84 123 456 789',
            notes: 'Please prepare extra tennis balls',
            bookingDate: '2026-02-01',
            totalPrice: 500000
          },
          {
            id: 'BK-2026-002',
            courtType: 'badminton',
            courtName: 'Badminton Court',
            date: '2026-02-08',
            timeSlot: '10:00',
            duration: '1.5',
            numberOfPeople: '2',
            status: 'upcoming',
            fullName: 'Tran Thi B',
            email: 'tranthib@email.com',
            phone: '+84 987 654 321',
            notes: '',
            bookingDate: '2026-01-25',
            totalPrice: 300000
          },
          {
            id: 'BK-2026-003',
            courtType: 'basketball',
            courtName: 'Basketball Court',
            date: '2026-01-28',
            timeSlot: '18:00',
            duration: '2',
            numberOfPeople: '10',
            status: 'completed',
            fullName: 'Le Van C',
            email: 'levanc@email.com',
            phone: '+84 111 222 333',
            notes: 'Team practice session',
            bookingDate: '2026-01-20',
            totalPrice: 600000
          },
          {
            id: 'BK-2026-004',
            courtType: 'golf',
            courtName: 'Golf Course',
            date: '2026-01-15',
            timeSlot: '08:00',
            duration: '3',
            numberOfPeople: '4',
            status: 'completed',
            fullName: 'Pham Thi D',
            email: 'phamthid@email.com',
            phone: '+84 444 555 666',
            notes: 'Early morning tee time',
            bookingDate: '2026-01-05',
            totalPrice: 1200000
          },
          {
            id: 'BK-2026-005',
            courtType: 'tennis',
            courtName: 'Tennis Court',
            date: '2026-01-20',
            timeSlot: '16:00',
            duration: '1',
            numberOfPeople: '2',
            status: 'cancelled',
            fullName: 'Hoang Van E',
            email: 'hoangvane@email.com',
            phone: '+84 777 888 999',
            notes: 'Weather concerns',
            bookingDate: '2026-01-10',
            totalPrice: 250000
          }
        ];

        setBookings(mockBookings);
        setFilteredBookings(mockBookings);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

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
        booking.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.courtName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.fullName.toLowerCase().includes(searchQuery.toLowerCase())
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
          ? { ...booking, status: 'cancelled' }
          : booking
      ));

      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (error) {
      console.error('Error cancelling booking:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      upcoming: { label: 'Upcoming', class: 'status-upcoming', icon: '📅' },
      completed: { label: 'Completed', class: 'status-completed', icon: '✓' },
      cancelled: { label: 'Cancelled', class: 'status-cancelled', icon: '✕' }
    };

    const config = statusConfig[status] || statusConfig.upcoming;

    return (
      <span className={`status-badge ${config.class}`}>
        <span className="status-icon">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  const getCourtIcon = (courtType) => {
    const icons = {
      tennis: '🎾',
      badminton: '🏸',
      basketball: '🏀',
      golf: '⛳'
    };
    return icons[courtType] || '🏟️';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  return (
    <div className="history-page">
      {/* Header */}
      <section className="history-header">
        <div className="header-content">
          <div className="header-text">
            <h1 className="page-title">My Bookings</h1>
            <p className="page-subtitle">Track and manage all your court reservations</p>
          </div>
          <button className="btn-new-booking" onClick={() => window.location.href = '/booking'}>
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
              className={`filter-tab ${filter === 'upcoming' ? 'active' : ''}`}
              onClick={() => setFilter('upcoming')}
            >
              Upcoming
              <span className="tab-count">
                {bookings.filter(b => b.status === 'upcoming').length}
              </span>
            </button>
            <button
              className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Completed
              <span className="tab-count">
                {bookings.filter(b => b.status === 'completed').length}
              </span>
            </button>
            <button
              className={`filter-tab ${filter === 'cancelled' ? 'active' : ''}`}
              onClick={() => setFilter('cancelled')}
            >
              Cancelled
              <span className="tab-count">
                {bookings.filter(b => b.status === 'cancelled').length}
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
                      <div className="court-icon-large">{getCourtIcon(booking.courtType)}</div>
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
                          {new Date(booking.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>

                      <div className="info-item">
                        <span className="info-label">Time</span>
                        <span className="info-value">{booking.timeSlot}</span>
                      </div>

                      <div className="info-item">
                        <span className="info-label">Duration</span>
                        <span className="info-value">{booking.duration}h</span>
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
                      {booking.status === 'upcoming' && (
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
              <strong>{new Date(selectedBooking?.date).toLocaleDateString()}</strong>?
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
