package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.config.VNPayConfig;
import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentType;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import com.group5.TennisCourtManagementSystem.service.NotificationService;
import com.group5.TennisCourtManagementSystem.service.VNPayService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class VNPayServiceImpl implements VNPayService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VNPAY_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    VNPayConfig vnPayConfig;
    PaymentRepository paymentRepository;
    BookingRepository bookingRepository;
    NotificationService notificationService;

    /**
     * Tạo URL thanh toán VNPay
     * - DEPOSIT: thanh toán 50% tổng giá
     * - FULL_PAYMENT: thanh toán 100% tổng giá
     */
    @Override
    @Transactional
    public String createPaymentUrl(Long bookingId, PaymentType paymentType, String ipAddress) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân với ID: " + bookingId));

        // Kiểm tra trạng thái booking hợp lệ
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Đơn đặt sân đã bị hủy, không thể thanh toán");
        }
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Đơn đặt sân đã hoàn thành");
        }

        // Tính số tiền thanh toán
        Double totalPrice = booking.getTotalPrice();
        Double amount;
        if (paymentType == PaymentType.DEPOSIT) {
            amount = Math.ceil(totalPrice * 0.5); // Đặt cọc 50%
        } else {
            amount = totalPrice; // Thanh toán 100%
        }

        // Tạo mã giao dịch duy nhất
        String txnRef = generateTxnRef();

        // Lưu payment record với trạng thái PENDING
        Payment payment = Payment.builder()
                .booking(booking)
                .amount(amount)
                .transactionId(txnRef)
                .status(PaymentStatus.PENDING)
                .paymentType(paymentType)
                .method("VNPay")
                .build();
        paymentRepository.save(payment);
        // Tạo các tham số VNPay
        String tmnCode = safeTrim(vnPayConfig.getVnpTmnCode());
        String hashSecret = safeTrim(vnPayConfig.getVnpHashSecret());

        Map<String, String> vnpParams = new TreeMap<>();
        vnpParams.put("vnp_Version", vnPayConfig.getVnpVersion());
        vnpParams.put("vnp_Command", vnPayConfig.getVnpCommand());
        vnpParams.put("vnp_TmnCode", tmnCode);
        vnpParams.put("vnp_Amount", String.valueOf((long) (amount * 100))); // VNPay yêu cầu nhân 100
        vnpParams.put("vnp_CurrCode", vnPayConfig.getVnpCurrCode());
        vnpParams.put("vnp_TxnRef", txnRef);
        String orderInfo;
        String courtName = removeDiacritics(booking.getCourt().getName());
        if (paymentType == PaymentType.DEPOSIT) {
            orderInfo = "Dat coc 50 phan tram san " + courtName + " - Booking " + bookingId;
        } else {
            orderInfo = "Thanh toan 100 phan tram san " + courtName + " - Booking " + bookingId;
        }
        vnpParams.put("vnp_OrderInfo", orderInfo);
        vnpParams.put("vnp_OrderType", "billpayment");
        vnpParams.put("vnp_Locale", vnPayConfig.getVnpLocale());
        vnpParams.put("vnp_ReturnUrl", vnPayConfig.getVnpReturnUrl());
        vnpParams.put("vnp_IpAddr", ipAddress);

        // Thời gian tạo & hết hạn
        LocalDateTime now = LocalDateTime.now(VN_ZONE);
        vnpParams.put("vnp_CreateDate", now.format(VNPAY_DATE_FORMAT));
        vnpParams.put("vnp_ExpireDate", now.plusMinutes(30).format(VNPAY_DATE_FORMAT));

        // Tạo chuỗi hash và URL
        List<String> hashParts = new ArrayList<>();
        List<String> queryParts = new ArrayList<>();
        for (Map.Entry<String, String> entry : vnpParams.entrySet()) {
            String fieldName = entry.getKey();
            String fieldValue = entry.getValue();
            if (fieldValue == null || fieldValue.isEmpty()) {
                continue;
            }

            String encodedName = encodeForVnpay(fieldName);
            String encodedValue = encodeForVnpay(fieldValue);
            hashParts.add(encodedName + '=' + encodedValue);
            queryParts.add(encodedName + '=' + encodedValue);
        }

        String hashData = String.join("&", hashParts);
        StringBuilder queryUrl = new StringBuilder(String.join("&", queryParts));

        String secureHash = hmacSHA512(hashSecret, hashData);
        queryUrl.append("&vnp_SecureHash=").append(secureHash);

        log.debug("VNPay create request - txnRef: {}, tmnCode: {}, amount(x100): {}", txnRef, tmnCode,
                vnpParams.get("vnp_Amount"));
        log.debug("VNPay hashData: {}", hashData);
        log.debug("VNPay secureHash: {}", secureHash);

        String paymentUrl = vnPayConfig.getVnpPayUrl() + "?" + queryUrl;
        log.debug("VNPay paymentUrl: {}", paymentUrl);
        log.info("VNPay Payment URL created for booking #{}, paymentType: {}, amount: {}", bookingId, paymentType,
                amount);

        return paymentUrl;
    }

    /**
     * Xử lý kết quả thanh toán từ VNPay (Return URL)
     */
    @Override
    @Transactional
    public Payment processPaymentReturn(Map<String, String> vnpParams) {
        // Xác thực chữ ký
        String vnpSecureHash = normalizeSecureHash(vnpParams.get("vnp_SecureHash"));
        Map<String, String> fields = new TreeMap<>(vnpParams);
        fields.remove("vnp_SecureHashType");
        fields.remove("vnp_SecureHash");

        String signValue = normalizeSecureHash(hashAllFields(fields));
        if (!signValue.equals(vnpSecureHash)) {
            log.warn("VNPay return checksum mismatch - expected: {}, actual: {}", signValue, vnpSecureHash);
            throw new RuntimeException("Chữ ký VNPay không hợp lệ");
        }

        String txnRef = vnpParams.get("vnp_TxnRef");
        String responseCode = vnpParams.get("vnp_ResponseCode");
        String transactionStatus = vnpParams.get("vnp_TransactionStatus");

        Payment payment = paymentRepository.findByTransactionId(txnRef)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giao dịch với mã: " + txnRef));

        // Đã xử lý rồi thì bỏ qua
        if (payment.getStatus() != PaymentStatus.PENDING) {
            return payment;
        }

        boolean paymentSucceeded = false;
        if ("00".equals(responseCode) && "00".equals(transactionStatus)) {
            // Thanh toán thành công
            if (payment.getPaymentType() == PaymentType.DEPOSIT) {
                payment.setStatus(PaymentStatus.DEPOSITED);
                payment.getBooking().setStatus(BookingStatus.CONFIRMED);
            } else {
                payment.setStatus(PaymentStatus.PAID);
                payment.getBooking().setStatus(BookingStatus.CONFIRMED);
            }
            payment.setPaidAt(LocalDateTime.now());

            // Cập nhật booking
            bookingRepository.save(payment.getBooking());
            log.info("Payment SUCCESS - TxnRef: {}, Type: {}", txnRef, payment.getPaymentType());
            paymentSucceeded = true;
        } else {
            // Thanh toán thất bại
            payment.setStatus(PaymentStatus.FAILED);
            log.warn("Payment FAILED - TxnRef: {}, ResponseCode: {}", txnRef, responseCode);
        }

        Payment savedPayment = paymentRepository.save(payment);
        if (paymentSucceeded) {
            sendPaymentSuccessNotification(savedPayment, txnRef);
        }

        return savedPayment;
    }

    /**
     * Xử lý IPN (Instant Payment Notification) từ VNPay
     * VNPay gọi endpoint này ở server-to-server
     */
    @Override
    @Transactional
    public Map<String, String> processIPN(Map<String, String> vnpParams) {
        Map<String, String> result = new HashMap<>();

        try {
            // Xác thực chữ ký
            String vnpSecureHash = normalizeSecureHash(vnpParams.get("vnp_SecureHash"));
            Map<String, String> fields = new TreeMap<>(vnpParams);
            fields.remove("vnp_SecureHashType");
            fields.remove("vnp_SecureHash");

            String signValue = normalizeSecureHash(hashAllFields(fields));
            if (!signValue.equals(vnpSecureHash)) {
                log.warn("VNPay IPN checksum mismatch - expected: {}, actual: {}", signValue, vnpSecureHash);
                result.put("RspCode", "97");
                result.put("Message", "Invalid Checksum");
                return result;
            }

            String txnRef = vnpParams.get("vnp_TxnRef");
            String responseCode = vnpParams.get("vnp_ResponseCode");
            String transactionStatus = vnpParams.get("vnp_TransactionStatus");

            Optional<Payment> paymentOpt = paymentRepository.findByTransactionId(txnRef);
            if (paymentOpt.isEmpty()) {
                result.put("RspCode", "01");
                result.put("Message", "Order not found");
                return result;
            }

            Payment payment = paymentOpt.get();

            // Kiểm tra số tiền
            long vnpAmount = Long.parseLong(vnpParams.get("vnp_Amount")) / 100;
            if (vnpAmount != payment.getAmount().longValue()) {
                result.put("RspCode", "04");
                result.put("Message", "Invalid Amount");
                return result;
            }

            // Kiểm tra trạng thái đơn - nếu đã xử lý rồi
            if (payment.getStatus() != PaymentStatus.PENDING) {
                result.put("RspCode", "02");
                result.put("Message", "Order already confirmed");
                return result;
            }

            boolean paymentSucceeded = false;
            if ("00".equals(responseCode) && "00".equals(transactionStatus)) {
                if (payment.getPaymentType() == PaymentType.DEPOSIT) {
                    payment.setStatus(PaymentStatus.DEPOSITED);
                    payment.getBooking().setStatus(BookingStatus.CONFIRMED);
                } else {
                    payment.setStatus(PaymentStatus.PAID);
                    payment.getBooking().setStatus(BookingStatus.CONFIRMED);
                }
                payment.setPaidAt(LocalDateTime.now());
                bookingRepository.save(payment.getBooking());
                paymentSucceeded = true;
            } else {
                payment.setStatus(PaymentStatus.FAILED);
            }

            Payment savedPayment = paymentRepository.save(payment);
            if (paymentSucceeded) {
                sendPaymentSuccessNotification(savedPayment, txnRef);
            }

            result.put("RspCode", "00");
            result.put("Message", "Confirm Success");

        } catch (Exception e) {
            log.error("Error processing VNPay IPN", e);
            result.put("RspCode", "99");
            result.put("Message", "Unknown error");
        }

        return result;
    }

    @Override
    public List<Payment> getPaymentsByBookingId(Long bookingId) {
        return paymentRepository.findByBookingId(bookingId);
    }

    @Override
    public Payment getPaymentById(Long paymentId) {
        return paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giao dịch thanh toán với ID: " + paymentId));
    }

    @Override
    @Transactional
    public Payment markBookingAsFullyPaid(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân với ID: " + bookingId));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Đơn đặt sân đã bị hủy, không thể cập nhật thanh toán");
        }
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Đơn đặt sân đã hoàn thành");
        }

        List<Payment> bookingPayments = paymentRepository.findByBookingId(bookingId);

        Optional<Payment> latestPaidPayment = bookingPayments.stream()
                .filter(p -> p.getStatus() == PaymentStatus.PAID)
                .max(Comparator.comparing(Payment::getCreatedAt, Comparator.nullsLast(LocalDateTime::compareTo)));

        if (latestPaidPayment.isPresent()) {
            if (booking.getStatus() == BookingStatus.PENDING) {
                booking.setStatus(BookingStatus.CONFIRMED);
                bookingRepository.save(booking);
            }
            return latestPaidPayment.get();
        }

        double totalPrice = booking.getTotalPrice() == null ? 0D : booking.getTotalPrice();
        double paidAmount = bookingPayments.stream()
                .filter(p -> p.getStatus() == PaymentStatus.DEPOSITED || p.getStatus() == PaymentStatus.PAID)
                .mapToDouble(p -> p.getAmount() == null ? 0D : p.getAmount())
                .sum();

        double remainingAmount = Math.max(totalPrice - paidAmount, 0D);
        double amountToRecord = paidAmount > 0D ? remainingAmount : totalPrice;

        Payment offlinePayment = Payment.builder()
                .booking(booking)
                .amount(amountToRecord)
                .transactionId("OFFLINE-" + bookingId + "-" + System.currentTimeMillis())
                .status(PaymentStatus.PAID)
                .paymentType(PaymentType.FULL_PAYMENT)
                .method("OFFLINE")
                .paidAt(LocalDateTime.now())
                .build();

        Payment savedPayment = paymentRepository.save(offlinePayment);

        if (booking.getStatus() == BookingStatus.PENDING) {
            booking.setStatus(BookingStatus.CONFIRMED);
            bookingRepository.save(booking);
        }

        sendPaymentSuccessNotification(savedPayment, savedPayment.getTransactionId());
        log.info("Booking #{} marked as fully paid by staff/admin", bookingId);
        return savedPayment;
    }

    private void sendPaymentSuccessNotification(Payment payment, String transactionId) {
        try {
            Booking booking = payment.getBooking();
            NotificationRequest request = NotificationRequest.builder()
                    .userId(booking.getUser().getUserID())
                    .type(NotificationType.PAYMENT_SUCCESS)
                    .title("Thanh toán thành công")
                    .content("Thanh toán cho đơn đặt sân #" + booking.getId() + " đã thành công. Mã giao dịch: "
                            + safeTrim(transactionId))
                    .relatedBookingId(booking.getId())
                    .build();
            notificationService.sendNotification(request);
        } catch (Exception ex) {
            log.error("Failed to send payment success notification. paymentId={}, bookingId={}",
                    payment.getId(),
                    payment.getBooking() != null ? payment.getBooking().getId() : null,
                    ex);
        }
    }

    // =================== HELPER METHODS ===================

    /**
     * Tạo mã giao dịch duy nhất
     */
    private String generateTxnRef() {
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return LocalDateTime.now(VN_ZONE).format(VNPAY_DATE_FORMAT) + random;
    }

    /**
     * Tạo HMAC SHA-512
     */
    private String hmacSHA512(String key, String data) {
        try {
            Mac hmac512 = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
            hmac512.init(secretKey);
            byte[] bytes = hmac512.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(2 * bytes.length);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b & 0xff));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi tạo HMAC SHA-512", e);
        }
    }

    /**
     * Hash tất cả field để xác thực chữ ký VNPay
     */
    private String hashAllFields(Map<String, String> fields) {
        List<String> parts = new ArrayList<>();
        for (Map.Entry<String, String> entry : fields.entrySet()) {
            String fieldName = entry.getKey();
            String fieldValue = entry.getValue();
            if (fieldValue == null || fieldValue.isEmpty() || !fieldName.startsWith("vnp_")) {
                continue;
            }
            parts.add(encodeForVnpay(fieldName) + '=' + encodeForVnpay(fieldValue));
        }

        String rawData = String.join("&", parts);
        return hmacSHA512(safeTrim(vnPayConfig.getVnpHashSecret()), rawData);
    }

    private String encodeForVnpay(String value) {
        try {
            return URLEncoder.encode(value, StandardCharsets.US_ASCII.toString());
        } catch (Exception e) {
            return "";
        }
    }

    private String removeDiacritics(String str) {
        if (str == null)
            return "";
        try {
            String temp = java.text.Normalizer.normalize(str, java.text.Normalizer.Form.NFD);
            java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
            return pattern.matcher(temp).replaceAll("").replace('đ', 'd').replace('Đ', 'D');
        } catch (Exception e) {
            return str;
        }
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }

    private String normalizeSecureHash(String hash) {
        return safeTrim(hash).toUpperCase(Locale.ROOT);
    }
}
