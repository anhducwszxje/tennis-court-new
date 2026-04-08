package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.BookingRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.impl.BookingServiceImpl;
import com.group5.TennisCourtManagementSystem.service.impl.UserServiceImpl;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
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
    BookingServiceImpl bookingServiceImpl;
    PaymentRepository paymentRepository;

    // POST /api/bookings
    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@RequestBody BookingRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        String username = jwt.getSubject();
        Booking booking = bookingServiceImpl.createBooking(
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
        Booking booking = bookingServiceImpl.updateBooking(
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
        return ResponseEntity.ok(convertToResponse(bookingServiceImpl.getBookingById(bookingId)));
    }

    @GetMapping("/user")
    public ResponseEntity<List<BookingResponse>> getBookingsByUserId(@AuthenticationPrincipal Jwt jwt) {
        String username = jwt.getSubject();
        return ResponseEntity.ok(convertListToResponse(bookingServiceImpl.getMyHistory(username)));
    }

    // Tìm các đơn đặt của sân
    @GetMapping("/court/{courtId}")
    public ResponseEntity<List<BookingResponse>> getBookingsByCourtId(@PathVariable Long courtId) {
        return ResponseEntity.ok(convertListToResponse(bookingServiceImpl.getBookingsByCourtId(courtId)));
    }

    @PutMapping("/{bookingId}/confirm")
    public ResponseEntity<BookingResponse> confirmBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingServiceImpl.confirmBooking(bookingId)));
    }

    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(convertToResponse(bookingServiceImpl.cancelBooking(bookingId)));
    }

    @GetMapping("/available")
    public ResponseEntity<List<Booking>> checkAvailable(
            @RequestParam Long courtId,
            @RequestParam LocalDate date,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime startTime,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime endTime) {
        LocalDateTime start = LocalDateTime.of(date, startTime);
        LocalDateTime end = LocalDateTime.of(date, endTime);

        return ResponseEntity.ok(
                bookingServiceImpl.findBookingsByCourtIdAtDate(courtId, start, end));
    }

    // @PutMapping("/{bookingId}/confirm")

    private BookingResponse convertToResponse(Booking booking) {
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
                .build();
    }

    private List<BookingResponse> convertListToResponse(List<Booking> bookings) {
        List<BookingResponse> bookingResponses = new ArrayList<>();
        for (Booking booking : bookings) {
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
                    .build());
        }
        return bookingResponses;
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
