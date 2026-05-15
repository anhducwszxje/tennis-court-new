package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.PaymentRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.PayRemainingRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.PaymentResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.PendingPaymentListResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.PaymentDetailResponse;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.service.impl.VNPayServiceImpl;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class PaymentController {

    VNPayServiceImpl vnPayService;

    @Value("${app.frontend.base-url}")
    @NonFinal
    String frontendBaseUrl;

    /*
     * Tạo URL thanh toán VNPay
     * POST /api/payment/vnpay/create
     * Body: { "bookingId": 1, "paymentType": "DEPOSIT" | "FULL_PAYMENT" }
     */
    @PostMapping("/vnpay/create")
    public ResponseEntity<ApiResponse<PaymentResponse>> createPayment(
            @RequestBody PaymentRequest request,
            HttpServletRequest httpRequest) {
        String ipAddress = getClientIP(httpRequest);
        String paymentUrl = vnPayService.createPaymentUrl(
                request.getBookingId(),
                request.getPaymentType(),
                ipAddress);
        PaymentResponse response = PaymentResponse.builder()
                .bookingId(request.getBookingId())
                .paymentType(request.getPaymentType())
                .paymentUrl(paymentUrl)
                .build();
        return ResponseEntity.ok(ApiResponse.<PaymentResponse>builder()
                .code(0)
                .message("Tạo URL thanh toán thành công")
                .result(response)
                .build());
    }

    /*
     * VNPay Return URL - redirect người dùng về sau khi thanh toán
     * GET /api/payment/vnpay/return
     */
    @GetMapping("/vnpay/return")
    public void handleVNPayReturn(HttpServletRequest request, HttpServletResponse response) throws IOException {
        Map<String, String> vnpParams = extractVNPayParams(request);
        Payment payment = vnPayService.processPaymentReturn(vnpParams);
        String responseCode = vnpParams.get("vnp_ResponseCode");

        // User cancelled on VNPay screen -> send back to checkout page they came from.
        if ("24".equals(responseCode)) {
            String checkoutUrl = UriComponentsBuilder.fromUriString(frontendBaseUrl + "/payment/" + payment.getBooking().getId())
                .queryParam("paymentType", payment.getPaymentType().name())
                .queryParam("courtId", payment.getBooking().getCourt().getId())
                .queryParam("cancelled", "true")
                .build(true)
                .toUriString();
            response.sendRedirect(checkoutUrl);
            return;
        }

        // Redirect về frontend với kết quả thanh toán
        String status = (payment.getStatus() == PaymentStatus.DEPOSITED || payment.getStatus() == PaymentStatus.PAID)
            ? "success"
            : "failed";

        String redirectUrl = UriComponentsBuilder.fromUriString(frontendBaseUrl + "/payment/result")
            .queryParam("status", status)
            .queryParam("bookingId", payment.getBooking().getId())
            .queryParam("amount", payment.getAmount().longValue())
            .queryParam("transactionId", payment.getTransactionId())
            .queryParam("paymentType", payment.getPaymentType().name())
            .build(true)
            .toUriString();

        response.sendRedirect(redirectUrl);
    }

    /*
     * VNPay IPN URL - server-to-server notification
     * GET /api/payment/vnpay/ipn
     */
    @GetMapping("/vnpay/ipn")
    public ResponseEntity<Map<String, String>> handleVNPayIPN(HttpServletRequest request) {
        Map<String, String> vnpParams = extractVNPayParams(request);
        Map<String, String> result = vnPayService.processIPN(vnpParams);
        return ResponseEntity.ok(result);
    }

    /*
     * Lấy danh sách thanh toán theo booking
     * GET /api/payment/booking/{bookingId}
     */
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getPaymentsByBooking(@PathVariable Long bookingId) {
        List<Payment> payments = vnPayService.getPaymentsByBookingId(bookingId);
        List<PaymentResponse> paymentResponses = payments.stream()
                .map(this::convertToResponse)
                .toList();
        return ResponseEntity.ok(ApiResponse.<List<PaymentResponse>>builder()
                .code(0)
                .message("Thành công")
                .result(paymentResponses)
                .build());
    }

    /*
     * Lấy thông tin thanh toán theo ID
     * GET /api/payment/{paymentId}
     */
    @GetMapping("/{paymentId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentById(@PathVariable Long paymentId) {
        Payment payment = vnPayService.getPaymentById(paymentId);
        return ResponseEntity.ok(ApiResponse.<PaymentResponse>builder()
                .code(0)
                .message("Thành công")
                .result(convertToResponse(payment))
                .build());
    }

    /*
     * STAFF/ADMIN đánh dấu booking đã thanh toán đủ 100%
     * PUT /api/payment/booking/{bookingId}/mark-full-paid
     */
    @PutMapping("/booking/{bookingId}/mark-full-paid")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<ApiResponse<PaymentResponse>> markBookingAsFullyPaid(@PathVariable Long bookingId) {
        Payment payment = vnPayService.markBookingAsFullyPaid(bookingId);
        return ResponseEntity.ok(ApiResponse.<PaymentResponse>builder()
                .code(0)
                .message("Cập nhật trạng thái thanh toán 100% thành công")
                .result(convertToResponse(payment))
                .build());
    }

    /*
     * Payment Center: Lấy danh sách booking còn công nợ cho user
     * GET /api/payment/pending-for-user
     */
    @GetMapping("/pending-for-user")
    public ResponseEntity<ApiResponse<PendingPaymentListResponse>> getPendingPaymentsForUser(
            @AuthenticationPrincipal Jwt jwt) {
        String username = jwt.getSubject();
        PendingPaymentListResponse response = vnPayService.getPendingPaymentsForUser(username);
        return ResponseEntity.ok(ApiResponse.<PendingPaymentListResponse>builder()
                .code(0)
                .message("Danh sách thanh toán còn lại")
                .result(response)
                .build());
    }

    /*
     * Payment Center: Chi tiết công nợ của 1 booking
     * GET /api/payment/booking/{bookingId}/details
     */
    @GetMapping("/booking/{bookingId}/details")
    public ResponseEntity<ApiResponse<PaymentDetailResponse>> getPaymentDetails(
            @PathVariable Long bookingId) {
        PaymentDetailResponse response = vnPayService.getPaymentDetails(bookingId);
        return ResponseEntity.ok(ApiResponse.<PaymentDetailResponse>builder()
                .code(0)
                .message("Chi tiết công nợ")
                .result(response)
                .build());
    }

    /*
     * Payment Center: Thanh toán phần còn lại
     * POST /api/payment/booking/{bookingId}/pay-remaining
     */
    @PostMapping("/booking/{bookingId}/pay-remaining")
    public ResponseEntity<ApiResponse<PaymentResponse>> payRemaining(
            @PathVariable Long bookingId,
            @RequestBody PayRemainingRequest request,
            HttpServletRequest httpRequest) {
        String ipAddress = getClientIP(httpRequest);
        Payment payment = vnPayService.payRemaining(bookingId, request, ipAddress);
        return ResponseEntity.ok(ApiResponse.<PaymentResponse>builder()
                .code(0)
                .message("Tạo thanh toán phần còn lại thành công")
                .result(convertToResponse(payment))
                .build());
    }

    // =================== HELPER METHODS ===================

    private PaymentResponse convertToResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .bookingId(payment.getBooking().getId())
                .courtName(payment.getBooking().getCourt().getName())
                .userName(payment.getBooking().getUser().getUsername())
                .totalBookingPrice(payment.getBooking().getTotalPrice())
                .amount(payment.getAmount())
                .paymentType(payment.getPaymentType())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .method(payment.getMethod())
                .paidAt(payment.getPaidAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }

    private Map<String, String> extractVNPayParams(HttpServletRequest request) {
        Map<String, String> vnpParams = new HashMap<>();
        Map<String, String[]> parameterMap = request.getParameterMap();
        for (Map.Entry<String, String[]> entry : parameterMap.entrySet()) {
            String key = entry.getKey();
            String[] values = entry.getValue();
            if (values != null && values.length > 0) {
                vnpParams.put(key, values[0]);
            }
        }
        return vnpParams;
    }

    private String getClientIP(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        String xRealIP = request.getHeader("X-Real-IP");
        if (xRealIP != null && !xRealIP.isEmpty()) {
            return xRealIP;
        }
        return request.getRemoteAddr();
    }
}
