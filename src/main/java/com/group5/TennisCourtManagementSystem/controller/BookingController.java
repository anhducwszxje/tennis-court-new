package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.BookingRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.BookingServiceUsageRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingServiceUsageResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.BookingServiceUsage;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.repository.BookingServiceUsageRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import com.group5.TennisCourtManagementSystem.service.BookingService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {
    BookingService bookingService;
    PaymentRepository paymentRepository;
    BookingServiceUsageRepository bookingServiceUsageRepository;

    // POST /api/bookings
    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@RequestBody BookingRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        String username = jwt.getSubject();
        Booking booking = bookingService.createBooking(
                username,
                request.getCourtId(),
                request.getStartTime(),
                request.getEndTime(),
                request.getNote(),
            request.getPromotionCode());

        return ResponseEntity.ok(convertToResponse(booking));
    }

    // Cập nhật/Sửa thông tin đặt sân
    @PutMapping("/{bookingId}")
    public ResponseEntity<BookingResponse> updateBooking(
            @PathVariable Long bookingId,
            @RequestBody BookingRequest request) {
        Booking booking = bookingService.updateBooking(
                bookingId,
                request.getCourtId(),
                request.getStartTime(),
                request.getEndTime(),
                request.getNote(),
                null // Trạng thái đơn đặt sân sẽ giữ nguyên
        );
        return ResponseEntity.ok(convertToResponse(booking));
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<BookingResponse> getBookingById(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingService.getBookingById(bookingId)));
    }

    @GetMapping("/user")
    public ResponseEntity<List<BookingResponse>> getBookingsByUserId(@AuthenticationPrincipal Jwt jwt) {
        String username = jwt.getSubject();
        return ResponseEntity.ok(convertListToResponse(bookingService.getMyHistory(username)));
    }

    // Tìm các đơn đặt của sân
    @GetMapping("/court/{courtId}")
    public ResponseEntity<List<BookingResponse>> getBookingsByCourtId(@PathVariable Long courtId) {
        return ResponseEntity.ok(convertListToResponse(bookingService.getBookingsByCourtId(courtId)));
    }

    @PutMapping("/{bookingId}/confirm")
    public ResponseEntity<BookingResponse> confirmBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingService.confirmBooking(bookingId)));
    }

    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingService.cancelBooking(bookingId)));
    }

    @PutMapping("/{bookingId}/complete")
    public ResponseEntity<BookingResponse> bookingCompleted(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingService.bookingCompleted(bookingId)));
    }

    @PutMapping("/{bookingId}/pending")
    public ResponseEntity<BookingResponse> bookingPending(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingService.bookingPending(bookingId)));
    }

    // Đổi List<Booking> thành List<BookingResponse>
    @GetMapping("/available")
    public ResponseEntity<List<BookingResponse>> checkAvailable(
            @RequestParam Long courtId,
            @RequestParam LocalDate date,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime startTime,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime endTime) {

        LocalDateTime start = LocalDateTime.of(date, startTime);
        LocalDateTime end = LocalDateTime.of(date, endTime);

        // Lấy list entity từ database
        List<Booking> bookings = bookingService.findBookingsByCourtIdAtDate(courtId, start, end);

        // Convert sang DTO để bẻ gãy vòng lặp vô hạn trước khi trả về JSON
        return ResponseEntity.ok(convertListToResponse(bookings));
    }

    @GetMapping("/getTopBookings")
    public ApiResponse<List<BookingResponse>> findTop5NearestBookings() {
        List<BookingResponse> responses = bookingService.findNearestBookings();
        enrichBookingResponsesWithPaymentInfo(responses);
        return ApiResponse.<List<BookingResponse>>builder()
                .result(responses)
                .build();
    }

    @GetMapping("/getAllBookings")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ApiResponse<List<BookingResponse>> findAllBookings() {
        List<BookingResponse> responses = bookingService.findAllBookings();
        enrichBookingResponsesWithPaymentInfo(responses);
        return ApiResponse.<List<BookingResponse>>builder()
                .result(responses)
                .build();
    }

    @GetMapping("/getBookingByStatus")
    public ApiResponse<List<BookingResponse>> findBookingsByStatus(@RequestParam BookingStatus status) {
        List<BookingResponse> responses = bookingService.findBookingByStatus(status);
        enrichBookingResponsesWithPaymentInfo(responses);
        return ApiResponse.<List<BookingResponse>>builder()
                .result(responses)
                .build();
    }

    @PutMapping("/{bookingId}/checkin")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<BookingResponse> checkinBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingService.checkinBooking(bookingId)));
    }

    @PutMapping("/{bookingId}/checkout")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<BookingResponse> checkoutBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingService.checkoutBooking(bookingId)));
    }
    // @PutMapping("/{bookingId}/confirm")

    @PutMapping("/{bookingId}/checkin-status")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<BookingResponse> updateCheckinStatus(
            @PathVariable Long bookingId,
            @RequestBody BookingRequest request) {
        return ResponseEntity.ok(
                convertToResponse(bookingService.updateCheckinStatus(bookingId, request.getCheckinStatus()))
        );
    }

    @PutMapping("/{bookingId}/checkout-status")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<BookingResponse> updateCheckoutStatus(
            @PathVariable Long bookingId,
            @RequestBody BookingRequest request) {
        return ResponseEntity.ok(
                convertToResponse(bookingService.updateCheckoutStatus(bookingId, request.getCheckoutStatus()))
        );
    }

    @GetMapping("/{bookingId}/service-usages")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<List<BookingServiceUsageResponse>> getServiceUsages(@PathVariable Long bookingId) {
        List<BookingServiceUsageResponse> responses = bookingService.getServiceUsages(bookingId)
                .stream()
                .map(this::convertUsageToResponse)
                .toList();
        return ResponseEntity.ok(responses);
    }

    @PostMapping("/{bookingId}/service-usages")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<BookingServiceUsageResponse> addServiceUsage(
            @PathVariable Long bookingId,
            @RequestBody BookingServiceUsageRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        BookingServiceUsage usage = bookingService.addServiceUsage(
                bookingId,
                request.getExtraServiceId(),
                request.getUnitPrice(),
                request.getQuantity(),
                request.getNote(),
                jwt != null ? jwt.getSubject() : null
        );
        return ResponseEntity.ok(convertUsageToResponse(usage));
    }

    @PutMapping("/{bookingId}/service-usages/{usageId}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<BookingServiceUsageResponse> updateServiceUsage(
            @PathVariable Long bookingId,
            @PathVariable Long usageId,
            @RequestBody BookingServiceUsageRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        BookingServiceUsage usage = bookingService.updateServiceUsage(
                bookingId,
                usageId,
                request.getUnitPrice(),
                request.getQuantity(),
                request.getNote(),
                jwt != null ? jwt.getSubject() : null
        );
        return ResponseEntity.ok(convertUsageToResponse(usage));
    }

    @DeleteMapping("/{bookingId}/service-usages/{usageId}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<Void> deleteServiceUsage(
            @PathVariable Long bookingId,
            @PathVariable Long usageId) {
        bookingService.deleteServiceUsage(bookingId, usageId);
        return ResponseEntity.noContent().build();
    }

    private BookingResponse convertToResponse(Booking booking) {
        List<BookingServiceUsage> usages = bookingServiceUsageRepository.findByBookingIdOrderByRecordedAtAsc(booking.getId());
        List<String> serviceNames = !usages.isEmpty()
            ? usages.stream().map(BookingServiceUsage::getServiceNameSnapshot).toList()
            : booking.getServices().stream().map(s -> s.getName()).toList();
        double servicesPrice = !usages.isEmpty()
            ? usages.stream().mapToDouble(u -> u.getLineTotal() == null ? 0D : u.getLineTotal()).sum()
            : booking.getServices().stream().mapToDouble(s -> s.getPrice()).sum();

        PaymentStatus paymentStatus = paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(booking.getId())
                .map(Payment::getStatus)
                .orElse(null);

        String displayStatus = toDisplayStatus(booking.getStatus(), paymentStatus);
        boolean allowPayment = isAllowPayment(displayStatus, booking.getStartTime());

        return BookingResponse.builder()
                .id(booking.getId())
                .courtName(booking.getCourt().getName())
                .userName(booking.getUser().getUsername())
                .startTime(booking.getStartTime())
                .endTime(booking.getEndTime())
                .totalPrice(booking.getTotalPrice())
                .status(booking.getStatus())
                .note(booking.getNote())
                .paymentStatus(paymentStatus)
                .displayStatus(displayStatus)
                .allowPayment(allowPayment)
                .checkinStatus(booking.getCheckinStatus())
                .checkoutStatus(booking.getCheckoutStatus())
                .services(serviceNames)
                .servicesPrice(servicesPrice)
                .lateCheckoutPenalty(booking.getLateCheckoutPenalty())
                .lateCheckoutMinutes(booking.getLateCheckoutMinutes())
                .actualCheckoutTime(booking.getActualCheckoutTime())
                .build();
    }

    private List<BookingResponse> convertListToResponse(List<Booking> bookings) {
        List<BookingResponse> bookingResponses = new ArrayList<>();
        for (Booking booking : bookings) {
            List<BookingServiceUsage> usages = bookingServiceUsageRepository.findByBookingIdOrderByRecordedAtAsc(booking.getId());
            List<String> serviceNames = !usages.isEmpty()
                ? usages.stream().map(BookingServiceUsage::getServiceNameSnapshot).toList()
                : booking.getServices().stream().map(s -> s.getName()).toList();
            double servicesPrice = !usages.isEmpty()
                ? usages.stream().mapToDouble(u -> u.getLineTotal() == null ? 0D : u.getLineTotal()).sum()
                : booking.getServices().stream().mapToDouble(s -> s.getPrice()).sum();

            PaymentStatus paymentStatus = paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(booking.getId())
                    .map(Payment::getStatus)
                    .orElse(null);

            String displayStatus = toDisplayStatus(booking.getStatus(), paymentStatus);
            boolean allowPayment = isAllowPayment(displayStatus, booking.getStartTime());

            bookingResponses.add(BookingResponse.builder()
                    .id(booking.getId())
                    .courtName(booking.getCourt().getName())
                    .userName(booking.getUser().getUsername())
                    .startTime(booking.getStartTime())
                    .endTime(booking.getEndTime())
                    .totalPrice(booking.getTotalPrice())
                    .status(booking.getStatus())
                    .note(booking.getNote())
                    .paymentStatus(paymentStatus)
                    .displayStatus(displayStatus)
                    .allowPayment(allowPayment)
                    .checkinStatus(booking.getCheckinStatus())
                    .checkoutStatus(booking.getCheckoutStatus())
                    .services(serviceNames)
                    .servicesPrice(servicesPrice)
                    .lateCheckoutPenalty(booking.getLateCheckoutPenalty())
                    .lateCheckoutMinutes(booking.getLateCheckoutMinutes())
                    .actualCheckoutTime(booking.getActualCheckoutTime())
                    .build());
        }
        return bookingResponses;
    }

    private BookingServiceUsageResponse convertUsageToResponse(BookingServiceUsage usage) {
        return BookingServiceUsageResponse.builder()
                .id(usage.getId())
                .extraServiceId(usage.getExtraService() != null ? usage.getExtraService().getId() : null)
                .serviceName(usage.getServiceNameSnapshot())
                .unitPrice(usage.getUnitPrice())
                .quantity(usage.getQuantity())
                .lineTotal(usage.getLineTotal())
                .note(usage.getNote())
                .recordedBy(usage.getRecordedBy())
                .recordedAt(usage.getRecordedAt())
                .build();
    }

    private void enrichBookingResponsesWithPaymentInfo(List<BookingResponse> responses) {
        if (responses == null || responses.isEmpty()) {
            return;
        }

        for (BookingResponse response : responses) {
            if (response == null || response.getId() == null) {
                continue;
            }

            PaymentStatus paymentStatus = paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(response.getId())
                    .map(Payment::getStatus)
                    .orElse(null);

            String displayStatus = toDisplayStatus(response.getStatus(), paymentStatus);
            boolean allowPayment = isAllowPayment(displayStatus, response.getStartTime());

            response.setPaymentStatus(paymentStatus);
            response.setDisplayStatus(displayStatus);
            response.setAllowPayment(allowPayment);
        }
    }

    private String toDisplayStatus(BookingStatus bookingStatus, PaymentStatus paymentStatus) {
        if (bookingStatus == BookingStatus.CANCELLED) {
            return "CANCELLED";
        }
        if (bookingStatus == BookingStatus.COMPLETED) {
            return "COMPLETED";
        }
        if (paymentStatus == PaymentStatus.PAID) {
            return "PAID";
        }
        if (paymentStatus == PaymentStatus.DEPOSITED) {
            return "DEPOSITED";
        }
        return "PENDING";
    }

    private boolean isAllowPayment(String displayStatus, LocalDateTime startTime) {
        if (startTime == null || !startTime.isAfter(LocalDateTime.now())) {
            return false;
        }
        return "PENDING".equals(displayStatus) || "DEPOSITED".equals(displayStatus);
    }
}
