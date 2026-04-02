package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.entity.Booking;

public interface EmailService {
    void sendBookingConfirmation(Booking booking);

    void sendBookingCancellation(Booking booking, String reason);

    void sendBookingReminder(Booking booking);

    void sendPaymentReceipt(Booking booking, String transactionId);
}
