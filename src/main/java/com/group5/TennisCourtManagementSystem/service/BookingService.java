package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.BookingServiceUsage;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingService{
    Booking createBooking(String username, Long courtId, LocalDateTime start, LocalDateTime end, String note, String promotionCode);
    Booking updateBooking(Long bookingId, Long courtId, LocalDateTime start, LocalDateTime end, String note, BookingStatus status);
    List<Booking> getMyHistory(String username);
    Booking getBookingById(Long bookingId);
    List<Booking> getBookingsByCourtId(Long courtId);
    Booking cancelBooking(Long bookingId);
    Booking confirmBooking(Long bookingId);
    void checkOverlap(Long courtId, LocalDateTime start, LocalDateTime end, Long excludeBookingId);
    List<Booking> findBookingsByCourtIdAtDate(Long courtId, LocalDateTime start, LocalDateTime end);

    List<BookingResponse> findNearestBookings();
    List<BookingResponse> findBookingByStatus(BookingStatus status);
    List<BookingResponse> findAllBookings();

    Booking bookingCompleted(Long bookingId);
    Booking bookingPending(Long bookingId);

    Booking checkinBooking(Long bookingId);
    Booking checkoutBooking(Long bookingId);
    Booking updateCheckinStatus(Long bookingId, Boolean checkinStatus);
    Booking updateCheckoutStatus(Long bookingId, Boolean checkoutStatus);

    List<BookingServiceUsage> getServiceUsages(Long bookingId);
    BookingServiceUsage addServiceUsage(Long bookingId, Long extraServiceId, Double unitPrice, Integer quantity, String note, String recordedBy);
    BookingServiceUsage updateServiceUsage(Long bookingId, Long usageId, Double unitPrice, Integer quantity, String note, String recordedBy);
    void deleteServiceUsage(Long bookingId, Long usageId);
}