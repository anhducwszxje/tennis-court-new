 import React, { useState } from 'react';
import BookingForm from '../../components/booking/BookingForm';
import CourtInfoCard from '../../components/court/CourtInfoCard';
import './BookingPage.css';
import { useParams } from 'react-router-dom';

const BookingPage = () => {
  const { courtId } = useParams(); // Get courtId from URL
  console.log("Court ID:", courtId);
  console.log("Booking component rendered");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  const handleBookingSubmit = async (formData) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In production, replace with actual API call:
      // const response = await fetch('/api/bookings', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData)
      // });
      // const data = await response.json();

      setBookingDetails(formData);
      setBookingSuccess(true);

      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setBookingSuccess(false);
      }, 5000);

    } catch (error) {
      console.error('Booking failed:', error);
      alert('Booking failed. Please try again.');
    }
  };

  const closeSuccessModal = () => {
    setBookingSuccess(false);
  };

  return (
    <div className="booking-page">
      {/* Hero Section */}
      <section className="booking-hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-icon">⛳</span>
            <span>Premium Sports Facilities</span>
          </div>
          <h1 className="hero-title">
            Book Your Perfect
            <span className="gradient-text"> Court Experience</span>
          </h1>
          <p className="hero-description">
            Reserve your preferred court with just a few clicks. Enjoy world-class facilities, 
            professional equipment, and an unforgettable sporting experience.
          </p>
          <div className="hero-features">
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Instant Confirmation</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Best Price Guarantee</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>24/7 Support</span>
            </div>
          </div>
        </div>
        <div className="hero-scroll-indicator">
          <span>Scroll to book</span>
          <div className="scroll-arrow"></div>
        </div>
      </section>

      <section className="court-info-section">
        <CourtInfoCard
         courtId = {courtId}
         />
      </section>

      {/* Booking Form Section */}
      <section className="booking-form-section">
        <BookingForm
         courtId = {courtId}
         onSubmit={handleBookingSubmit} 
         />
      </section>

      {/* Why Book With Us */}
      <section className="benefits-section">
        <div className="benefits-container">
          <div className="section-header">
            <span className="section-subtitle">Why Choose Us</span>
            <h2 className="section-title">Exceptional Benefits</h2>
            <div className="title-underline"></div>
          </div>

          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon-wrapper">
                <div className="benefit-icon">🏆</div>
              </div>
              <h3 className="benefit-title">Premium Facilities</h3>
              <p className="benefit-description">
                State-of-the-art courts maintained to professional standards with 
                top-quality equipment and amenities.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-wrapper">
                <div className="benefit-icon">💰</div>
              </div>
              <h3 className="benefit-title">Flexible Pricing</h3>
              <p className="benefit-description">
                Competitive rates with special packages for members, students, 
                and group bookings.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-wrapper">
                <div className="benefit-icon">📅</div>
              </div>
              <h3 className="benefit-title">Easy Scheduling</h3>
              <p className="benefit-description">
                Book online 24/7 with real-time availability. Modify or cancel 
                reservations with ease.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-wrapper">
                <div className="benefit-icon">👥</div>
              </div>
              <h3 className="benefit-title">Expert Coaching</h3>
              <p className="benefit-description">
                Access to certified coaches and training programs to improve 
                your game at all skill levels.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-wrapper">
                <div className="benefit-icon">🌟</div>
              </div>
              <h3 className="benefit-title">Member Perks</h3>
              <p className="benefit-description">
                Exclusive discounts, priority booking, and special events for 
                loyal members and regular players.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-wrapper">
                <div className="benefit-icon">🔒</div>
              </div>
              <h3 className="benefit-title">Secure Booking</h3>
              <p className="benefit-description">
                Safe and encrypted payment processing with instant confirmation 
                and booking receipts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Success Modal */}
      {bookingSuccess && (
        <div className="success-modal-overlay" onClick={closeSuccessModal}>
          <div className="success-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeSuccessModal}>×</button>
            
            <div className="success-animation">
              <div className="success-checkmark">
                <div className="check-icon">
                  <span className="icon-line line-tip"></span>
                  <span className="icon-line line-long"></span>
                  <div className="icon-circle"></div>
                  <div className="icon-fix"></div>
                </div>
              </div>
            </div>

            <h2 className="success-title">Booking Confirmed!</h2>
            <p className="success-message">
              Your court has been reserved successfully. A confirmation email 
              has been sent to <strong>{bookingDetails?.email}</strong>
            </p>

            {bookingDetails && (
              <div className="booking-summary">
                <div className="summary-item">
                  <span className="summary-label">Court Type:</span>
                  <span className="summary-value">{bookingDetails.courtType}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Date:</span>
                  <span className="summary-value">{bookingDetails.date}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Time:</span>
                  <span className="summary-value">{bookingDetails.timeSlot}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Duration:</span>
                  <span className="summary-value">{bookingDetails.duration} hours</span>
                </div>
              </div>
            )}

            <div className="success-actions">
              <button className="btn-primary" onClick={closeSuccessModal}>
                Make Another Booking
              </button>
              <button className="btn-secondary" onClick={() => window.location.href = '/my-bookings'}>
                View My Bookings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Ready to Play?</h2>
          <p className="cta-description">
            Join thousands of satisfied players who trust us with their court reservations
          </p>
          <button className="cta-button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span>Book Now</span>
            <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </section>
    </div>
  );
};

export default BookingPage;
