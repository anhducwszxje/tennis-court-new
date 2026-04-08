import React, { useState } from "react";
import BookingForm from "../../components/booking/BookingForm";
import CourtInfoCard from "../../components/court/CourtInfoCard";
import "./BookingPage.css";
import { useParams } from "react-router-dom";

const BookingPage = () => {
  const { courtId } = useParams(); // Get courtId from URL
  console.log("Court ID:", courtId);
  console.log("Booking component rendered");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  const handleBookingSubmit = async (formData) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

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
      console.error("Booking failed:", error);
      alert("Booking failed. Please try again.");
    }
  };

  const closeSuccessModal = () => {
    setBookingSuccess(false);
  };

  return (
    <div className="booking-page">

      

      {/* Booking Form Section */}
      <section className="booking-form-section">
        <BookingForm courtId={courtId} onSubmit={handleBookingSubmit} />
      </section>

      {/*Court Information */}
      <section className="court-info-section">
        <CourtInfoCard
         courtId = {courtId}
         />
      </section>

      

      {/* Success Modal */}
      {bookingSuccess && (
        <div className="success-modal-overlay" onClick={closeSuccessModal}>
          <div className="success-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeSuccessModal}>
              ×
            </button>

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
                  <span className="summary-value">
                    {bookingDetails.courtType}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Date:</span>
                  <span className="summary-value">{bookingDetails.date}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Time:</span>
                  <span className="summary-value">
                    {bookingDetails.timeSlot}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Duration:</span>
                  <span className="summary-value">
                    {bookingDetails.duration} hours
                  </span>
                </div>
              </div>
            )}

            <div className="success-actions">
              <button className="btn-primary" onClick={closeSuccessModal}>
                Make Another Booking
              </button>
              <button
                className="btn-secondary"
                onClick={() => (window.location.href = "/my-bookings")}
              >
                View My Bookings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CTA Section */}
      {/* <section className="cta-section">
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
      </section> */}
    </div>
  );
};

export default BookingPage;
