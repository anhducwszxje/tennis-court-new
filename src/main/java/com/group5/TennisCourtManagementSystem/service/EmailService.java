package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.User;

public interface EmailService {
    void sendBookingConfirmation(Booking booking);

    void sendBookingCancellation(Booking booking, String reason);

    void sendBookingReminder(Booking booking);

    void sendPaymentReceipt(Booking booking, String transactionId);

    void sendGeneralNotification(User user, Booking booking, String subject, String content);
}
