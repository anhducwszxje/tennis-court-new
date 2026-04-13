package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.enums.PaymentType;

import java.util.List;
import java.util.Map;

public interface VNPayService {
    // Tạo URL thanh toán VNPay cho một booking
    String createPaymentUrl(Long bookingId, PaymentType paymentType, String ipAddress);

    // Xử lý callback từ VNPay(return URL)
    Payment processPaymentReturn(Map<String, String> vnpParams);

    // Xử lý IPN từ VNPay
    Map<String, String> processIPN(Map<String, String> vnpParams);

    // Lấy danh sách thanh toán theo booking
    List<Payment> getPaymentsByBookingId(Long bookingId);

    // Lấy thông tin thanh toán theo ID
    Payment getPaymentById(Long paymentId);

    // Nhân viên/Admin đánh dấu đã thanh toán đủ 100% tại quầy
    Payment markBookingAsFullyPaid(Long bookingId);
}
