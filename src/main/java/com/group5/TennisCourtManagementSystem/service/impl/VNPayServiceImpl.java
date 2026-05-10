package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.config.VNPayConfig;
import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.PayRemainingRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.PendingPaymentListResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.PaymentDetailResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.BookingServiceUsage;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentType;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.BookingServiceUsageRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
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
    BookingServiceUsageRepository bookingServiceUsageRepository;
    UserRepository userRepository;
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
            double amountDue = calculateAmountDue(booking);
            if (amountDue <= 0) {
                throw new RuntimeException("Đơn đặt sân đã thanh toán đủ");
            }
        }

        // Tính số tiền thanh toán
        Double totalPrice = booking.getTotalPrice();
        double serviceCost = calculateTotalServiceCost(booking);
        Double totalCost = totalPrice + serviceCost;
        
        // Tính tổng đã thanh toán
        double amountPaid = paymentRepository.findByBookingIdAndStatusIn(booking.getId(),
                List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                .stream()
                .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                .sum();
                
        double amountDue = Math.max(totalCost - amountPaid, 0D);

        Double amount;
        if (paymentType == PaymentType.DEPOSIT) {
            // Nếu đã cọc hoặc thanh toán một phần rồi, tiền cọc có thể lớn hơn 50% tổng,
            // nhưng DEPOSIT thực ra chỉ áp dụng lúc mới tạo booking. 
            // Nếu đang trả nợ, luôn phải thanh toán nốt phần còn lại.
            if (amountPaid > 0) {
                amount = amountDue; // Nếu đã có thanh toán thì chỉ thanh toán nốt
            } else {
                amount = Math.ceil(totalCost * 0.5); // Đặt cọc 50%
            }
        } else {
            amount = amountDue; // Thanh toán phần còn nợ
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
                if (payment.getBooking().getStatus() == BookingStatus.PENDING) {
                    payment.getBooking().setStatus(BookingStatus.CONFIRMED);
                }
            } else {
                payment.setStatus(PaymentStatus.PAID);
                if (payment.getBooking().getStatus() == BookingStatus.PENDING) {
                    payment.getBooking().setStatus(BookingStatus.CONFIRMED);
                }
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
                    if (payment.getBooking().getStatus() == BookingStatus.PENDING) {
                        payment.getBooking().setStatus(BookingStatus.CONFIRMED);
                    }
                } else {
                    payment.setStatus(PaymentStatus.PAID);
                    if (payment.getBooking().getStatus() == BookingStatus.PENDING) {
                        payment.getBooking().setStatus(BookingStatus.CONFIRMED);
                    }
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
            double amountDue = calculateAmountDue(booking);
            if (amountDue <= 0) {
                throw new RuntimeException("Đơn đặt sân đã thanh toán đủ");
            }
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

    // =================== PAYMENT CENTER METHODS ===================

    /**
     * Lấy danh sách booking còn công nợ cho user
     */
    public PendingPaymentListResponse getPendingPaymentsForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy user: " + username));

        List<Booking> pendingBookings = bookingRepository.findByUserAndStatusIn(user, 
                List.of(BookingStatus.COMPLETED, BookingStatus.PENDING, BookingStatus.CONFIRMED));

        List<PendingPaymentListResponse.PendingPaymentItem> items = pendingBookings.stream()
                .filter(booking -> {
                    double amountDue = calculateAmountDue(booking);
                    double amountPaid = paymentRepository.findByBookingIdAndStatusIn(booking.getId(),
                            List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                            .stream()
                            .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                            .sum();

                    // Legacy: Nếu COMPLETED, amountPaid = 0, và không có dịch vụ -> coi như PAID (ẩn khỏi Pending)
                    if (booking.getStatus() == BookingStatus.COMPLETED && amountPaid == 0) {
                        double serviceCost = calculateTotalServiceCost(booking);
                        if (serviceCost == 0) {
                            return false;
                        }
                    }

                    return amountDue > 0;
                })
                .map(booking -> {
                    double courtCost = booking.getTotalPrice() != null ? booking.getTotalPrice() : 0D;
                    double serviceCost = calculateTotalServiceCost(booking);
                    double penaltyCost = booking.getLateCheckoutPenalty() != null
                            ? booking.getLateCheckoutPenalty().doubleValue() : 0D;
                    double amountPaid = paymentRepository.findByBookingIdAndStatusIn(booking.getId(),
                            List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                            .stream()
                            .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                            .sum();
                    double totalCost = courtCost + serviceCost + penaltyCost;
                    double amountDue = Math.max(totalCost - amountPaid, 0D);

                    String bookingTime = booking.getStartTime() + " - " + booking.getEndTime();
                    
                    return PendingPaymentListResponse.PendingPaymentItem.builder()
                            .bookingId(booking.getId())
                            .courtName(booking.getCourt().getName())
                            .bookingTime(bookingTime)
                            .totalCost((long) totalCost)
                            .amountPaid((long) amountPaid)
                            .amountDue((long) amountDue)
                            .courtCost((long) courtCost)
                            .serviceCost((long) serviceCost)
                            .surcharges((long) penaltyCost)
                            .status("PENDING_PAYMENT")
                            .build();
                })
                .toList();

        long totalPendingAmount = items.stream().mapToLong(PendingPaymentListResponse.PendingPaymentItem::getAmountDue).sum();

        long totalPaidEver = (long) pendingBookings.stream()
                .mapToDouble(booking -> paymentRepository.findByBookingIdAndStatusIn(booking.getId(),
                        List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                        .stream()
                        .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                        .sum())
                .sum();

        List<PendingPaymentListResponse.PendingPaymentItem> paidItems = pendingBookings.stream()
                .filter(booking -> {
                    double amountDue = calculateAmountDue(booking);
                    double amountPaid = paymentRepository.findByBookingIdAndStatusIn(booking.getId(),
                            List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                            .stream()
                            .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                            .sum();

                    // Legacy: Nếu COMPLETED, amountPaid = 0, và không có dịch vụ -> coi như PAID
                    if (booking.getStatus() == BookingStatus.COMPLETED && amountPaid == 0) {
                        double serviceCost = calculateTotalServiceCost(booking);
                        if (serviceCost == 0) {
                            return true;
                        }
                    }

                    return amountDue <= 0 && amountPaid > 0;
                })
                .map(booking -> {
                    double courtCost = booking.getTotalPrice() != null ? booking.getTotalPrice() : 0D;
                    double serviceCost = calculateTotalServiceCost(booking);
                    double penaltyCost = booking.getLateCheckoutPenalty() != null
                            ? booking.getLateCheckoutPenalty().doubleValue() : 0D;
                    double amountPaid = paymentRepository.findByBookingIdAndStatusIn(booking.getId(),
                            List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                            .stream()
                            .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                            .sum();
                    double totalCost = courtCost + serviceCost + penaltyCost;
                    
                    if (booking.getStatus() == BookingStatus.COMPLETED && amountPaid == 0) {
                        if (serviceCost == 0 && penaltyCost == 0) {
                            amountPaid = totalCost; // Legacy completed courts
                        }
                    }

                    double amountDue = 0D;

                    String bookingTime = booking.getStartTime() + " - " + booking.getEndTime();
                    
                    return PendingPaymentListResponse.PendingPaymentItem.builder()
                            .bookingId(booking.getId())
                            .courtName(booking.getCourt().getName())
                            .bookingTime(bookingTime)
                            .totalCost((long) totalCost)
                            .amountPaid((long) amountPaid)
                            .amountDue((long) amountDue)
                            .courtCost((long) courtCost)
                            .serviceCost((long) serviceCost)
                            .surcharges((long) penaltyCost)
                            .status("PAID")
                            .build();
                })
                .toList();

        return PendingPaymentListResponse.builder()
                .pendingCount(items.size())
                .pendingAmount(totalPendingAmount)
                .totalPaidAmount(totalPaidEver)
                .paidCount(paidItems.size())
                .bookings(items)
                .paidBookings(paidItems)
                .build();
    }

    /**
     * Lấy chi tiết công nợ của 1 booking
     */
    public PaymentDetailResponse getPaymentDetails(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy booking: " + bookingId));

        double courtCost = booking.getTotalPrice() != null ? booking.getTotalPrice() : 0D;

        List<PaymentDetailResponse.ServiceUsageDetail> serviceUsages = new ArrayList<>();
        
        if (booking.getServices() != null) {
            booking.getServices().forEach(s -> {
                serviceUsages.add(PaymentDetailResponse.ServiceUsageDetail.builder()
                        .serviceName(s.getName())
                        .quantity(1)
                        .unitPrice(s.getPrice() != null ? s.getPrice().longValue() : 0L)
                        .lineTotal(s.getPrice() != null ? s.getPrice().longValue() : 0L)
                        .build());
            });
        }

        bookingServiceUsageRepository.findByBookingIdOrderByRecordedAtAsc(bookingId)
                .forEach(usage -> {
                    serviceUsages.add(PaymentDetailResponse.ServiceUsageDetail.builder()
                            .serviceName(usage.getServiceNameSnapshot())
                            .quantity(usage.getQuantity())
                            .unitPrice(usage.getUnitPrice() != null ? usage.getUnitPrice().longValue() : 0L)
                            .lineTotal(usage.getLineTotal() != null ? usage.getLineTotal().longValue() : 0L)
                            .build());
                });

        double serviceCost = serviceUsages.stream()
                .mapToDouble(PaymentDetailResponse.ServiceUsageDetail::getLineTotal)
                .sum();

        // Tiền phạt quá giờ
        double penaltyCost = booking.getLateCheckoutPenalty() != null
                ? booking.getLateCheckoutPenalty().doubleValue() : 0D;

        List<PaymentDetailResponse.PaymentHistoryItem> paymentHistory =
                paymentRepository.findByBookingIdOrderByCreatedAtDesc(bookingId)
                .stream()
                .map(payment -> PaymentDetailResponse.PaymentHistoryItem.builder()
                        .amount(payment.getAmount() != null ? payment.getAmount().longValue() : 0L)
                        .type(payment.getPaymentType().name())
                        .paymentMethod(payment.getMethod())
                        .paidAt(payment.getPaidAt())
                        .status(payment.getStatus().name())
                        .build())
                .toList();

        double amountPaid = paymentRepository.findByBookingIdAndStatusIn(bookingId,
                List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                .stream()
                .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                .sum();

        double totalCost = courtCost + serviceCost + penaltyCost;
        double amountDue = Math.max(totalCost - amountPaid, 0D);

        String bookingTime = booking.getStartTime() + " - " + booking.getEndTime();

        return PaymentDetailResponse.builder()
                .bookingId(bookingId)
                .courtName(booking.getCourt().getName())
                .bookingTime(bookingTime)
            .actualCheckoutTime(booking.getActualCheckoutTime())
            .lateCheckoutMinutes(booking.getLateCheckoutMinutes())
            .lateCheckoutPenalty((long) penaltyCost)
                .courtCost((long) courtCost)
                .serviceUsages(serviceUsages)
                .totalServiceCost((long) serviceCost)
                .surcharges((long) penaltyCost)
                .totalCost((long) totalCost)
                .paymentHistory(paymentHistory)
                .amountPaid((long) amountPaid)
                .amountDue((long) amountDue)
                .build();
    }

    /**
     * Thanh toán phần còn lại của booking
     */
    @Transactional
    public Payment payRemaining(Long bookingId, PayRemainingRequest request, String ipAddress) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy booking: " + bookingId));

        double amountDue = calculateAmountDue(booking);
        if (amountDue <= 0) {
            throw new RuntimeException("Booking đã thanh toán đủ, không còn công nợ");
        }

        if (request.getAmount() == null || request.getAmount() <= 0) {
            throw new RuntimeException("Số tiền không hợp lệ");
        }

        if ("VNPAY".equalsIgnoreCase(request.getPaymentMethod())) {
            // Nếu là VNPAY, tạo URL thanh toán
            String paymentUrl = createPaymentUrl(bookingId, PaymentType.FULL_PAYMENT, ipAddress);
            // Note: Thực tế nên redirect tới VNPay, nhưng ở đây ta trả về payment object
            // Frontend sẽ handle redirect tới payment URL
            throw new RuntimeException("Redirect to VNPay: " + paymentUrl);
        } else {
            // Offline payment
            Payment payment = Payment.builder()
                    .booking(booking)
                    .amount(request.getAmount().doubleValue())
                    .transactionId("OFFLINE-" + bookingId + "-" + System.currentTimeMillis())
                    .status(PaymentStatus.PAID)
                    .paymentType(PaymentType.FULL_PAYMENT)
                    .method("OFFLINE")
                    .paidAt(LocalDateTime.now())
                    .build();

            Payment savedPayment = paymentRepository.save(payment);
            sendPaymentSuccessNotification(savedPayment, savedPayment.getTransactionId());
            log.info("Payment recorded for booking #{}, amount: {}", bookingId, request.getAmount());
            return savedPayment;
        }
    }

    /**
     * Tính toán công nợ còn lại của booking.
     * amountDue = courtPrice + serviceUsageTotal + lateCheckoutPenalty - paidAmount
     */
    private double calculateAmountDue(Booking booking) {
        double totalPrice = booking.getTotalPrice() != null ? booking.getTotalPrice() : 0D;

        double serviceCost = calculateTotalServiceCost(booking);

        // Tiền phạt quá giờ (BigDecimal -> double, an toàn với dữ liệu cũ = null)
        double penaltyCost = booking.getLateCheckoutPenalty() != null
                ? booking.getLateCheckoutPenalty().doubleValue()
                : 0D;

        double totalCost = totalPrice + serviceCost + penaltyCost;

        // Tính tổng đã thanh toán
        double amountPaid = paymentRepository.findByBookingIdAndStatusIn(booking.getId(),
                List.of(PaymentStatus.DEPOSITED, PaymentStatus.PAID))
                .stream()
                .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0D)
                .sum();

        return Math.max(totalCost - amountPaid, 0D);
    }

    // =================== HELPER METHODS ===================

    private double calculateTotalServiceCost(Booking booking) {
        double upfrontServiceCost = booking.getServices() != null ? 
                booking.getServices().stream().mapToDouble(s -> s.getPrice() != null ? s.getPrice() : 0D).sum() : 0D;

        double additionalServiceCost = bookingServiceUsageRepository.findByBookingIdOrderByRecordedAtAsc(booking.getId())
                .stream()
                .mapToDouble(u -> u.getLineTotal() != null ? u.getLineTotal() : 0D)
                .sum();

        return upfrontServiceCost + additionalServiceCost;
    }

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
