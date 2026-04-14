package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.BookingService;
import com.group5.TennisCourtManagementSystem.service.NotificationService;
import com.group5.TennisCourtManagementSystem.service.PromotionService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingServiceImpl implements BookingService {

    BookingRepository bookingRepository;
    CourtRepository courtRepository;
    UserRepository userRepository;
    NotificationService notificationService;
    PromotionService promotionService;

    @Override
    @Transactional
    public Booking createBooking(String username, Long courtId, LocalDateTime start, LocalDateTime end,
                                 String note, String promotionCode) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng với tên: " + username));

        Court court = courtRepository.findById(courtId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sân với ID: " + courtId));

        validateBookingTime(start, end);
        checkOverlap(courtId, start, end, null);

        Booking booking = Booking.builder()
                .user(user)
                .court(court)
                .startTime(start)
                .endTime(end)
                .totalPrice(calculateTotalPrice(start, end, court.getPricePerHour()))
                .status(BookingStatus.PENDING)
                .note(note)
                .build();

        booking = bookingRepository.save(booking);

        // Nếu user chọn mã promotion rõ ràng → phải apply thành công, không nuốt lỗi
        if (promotionCode != null && !promotionCode.isBlank()) {
            // Throws AppException nếu mã không hợp lệ → booking sẽ rollback do @Transactional
            promotionService.applyPromotionToBooking(booking.getId(), promotionCode);
            booking = bookingRepository.findById(booking.getId()).orElse(booking);
        } else {
            // Auto-apply: tìm mã tốt nhất, nếu không có thì bỏ qua
            try {
                promotionService.applyPromotionToBooking(booking.getId(), null);
                booking = bookingRepository.findById(booking.getId()).orElse(booking);
            } catch (AppException e) {
                log.warn("Auto-apply promotion skipped for bookingId={}: {}", booking.getId(), e.getMessage());
            }
        }

        safeSendNotification(
                booking,
                NotificationType.SYSTEM_ANNOUNCEMENT,
                "Đã tiếp nhận yêu cầu đặt sân",
                "Yêu cầu đặt sân #" + booking.getId() + " đã được tạo và đang chờ xác nhận."
        );

        return booking;
    }

    @Override
    @Transactional
    public Booking updateBooking(Long bookingId, Long courtId, LocalDateTime start, LocalDateTime end,
                                 String note, BookingStatus status) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân để cập nhật"));

        BookingStatus previousStatus = booking.getStatus();
        boolean scheduleChanged = false;
        boolean contentChanged = false;

        if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Không thể chỉnh sửa đơn đặt sân đã hoàn thành hoặc đã hủy");
        }

        if (courtId != null && !booking.getCourt().getId().equals(courtId)) {
            Court newCourt = courtRepository.findById(courtId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy sân mới"));
            booking.setCourt(newCourt);
            scheduleChanged = true;
        }

        if (start != null && end != null) {
            validateBookingTime(start, end);
            checkOverlap(booking.getCourt().getId(), start, end, bookingId);
            booking.setStartTime(start);
            booking.setEndTime(end);
            booking.setTotalPrice(calculateTotalPrice(start, end, booking.getCourt().getPricePerHour()));
            scheduleChanged = true;
        }

        if (note != null && !note.equals(booking.getNote())) {
            booking.setNote(note);
            contentChanged = true;
        }

        if (status != null && status != booking.getStatus()) {
            booking.setStatus(status);
        }

        Booking saved = bookingRepository.save(booking);

        if (status != null && status != previousStatus) {
            notifyStatusChange(saved, previousStatus, status);
        } else if (scheduleChanged || contentChanged) {
            safeSendNotification(
                    saved,
                    NotificationType.SYSTEM_ANNOUNCEMENT,
                    "Đơn đặt sân đã được cập nhật",
                    "Thông tin đơn đặt sân #" + saved.getId() + " đã được cập nhật. Vui lòng kiểm tra lại chi tiết."
            );
        }

        return saved;
    }

    @Override
    public List<Booking> getMyHistory(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng với tên: " + username));
        return bookingRepository.findByUserUserID(user.getUserID());
    }

    @Override
    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân"));
    }

    @Override
    public List<Booking> getBookingsByCourtId(Long courtId) {
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusHours(24L * 7);
        List<Booking> bookings = bookingRepository.findOverlappingBookings(courtId, startTime, endTime);
        if (bookings.isEmpty()) {
            throw new RuntimeException("Không tìm thấy đơn đặt sân");
        }
        return bookings;
    }

    @Override
    @Transactional
    public Booking cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (LocalDateTime.now().plusHours(24).isAfter(booking.getStartTime())) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_CANCEL);
        }

        if(booking.getStatus() == BookingStatus.COMPLETED){
            throw new AppException(ErrorCode.BOOKING_CANNOT_CANCEL);
        }
        BookingStatus previousStatus = booking.getStatus();

        booking.setStatus(BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(booking);
        notifyStatusChange(saved, previousStatus, BookingStatus.CANCELLED);
        return saved;
    }

    @Override
    @Transactional
    public Booking confirmBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_CONFIRM);
        }

        BookingStatus previousStatus = booking.getStatus();
        booking.setStatus(BookingStatus.CONFIRMED);
        Booking saved = bookingRepository.save(booking);
        notifyStatusChange(saved, previousStatus, BookingStatus.CONFIRMED);
        return saved;
    }

    @Override
    @Transactional
    public Booking bookingCompleted(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_COMPLETE);
        }

        BookingStatus previousStatus = booking.getStatus();

        booking.setStatus(BookingStatus.COMPLETED);
        Booking saved = bookingRepository.save(booking);
        notifyStatusChange(saved, previousStatus, BookingStatus.COMPLETED);
        return saved;
    }

    @Override
    @Transactional
    public Booking bookingPending(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân"));

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_PENDING);
        }

        booking.setStatus(BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    @Override
    public List<BookingResponse> findNearestBookings() {
        Pageable pageable = PageRequest.of(0, 10);
        List<Booking> list = bookingRepository.findTopRecentBookings(pageable);

        return list.stream()
                .map(booking -> BookingResponse.builder()
                        .id(booking.getId())
                        .courtName(booking.getCourt() != null ? booking.getCourt().getName() : null)
                        .userName(booking.getUser() != null ? booking.getUser().getUsername() : null)
                        .startTime(booking.getStartTime())
                        .endTime(booking.getEndTime())
                        .totalPrice(booking.getTotalPrice())
                        .status(booking.getStatus())
                        .note(booking.getNote())
                        .build())
                .toList();
    }

    @Override
    public List<BookingResponse> findBookingByStatus(BookingStatus status) {
        List<Booking> list = bookingRepository.findByStatus(status);
        return list.stream()
                .map(booking -> BookingResponse.builder()
                        .id(booking.getId())
                        .courtName(booking.getCourt() != null ? booking.getCourt().getName() : null)
                        .userName(booking.getUser() != null ? booking.getUser().getUsername() : null)
                        .startTime(booking.getStartTime())
                        .endTime(booking.getEndTime())
                        .totalPrice(booking.getTotalPrice())
                        .status(booking.getStatus())
                        .note(booking.getNote())
                        .build())
                .toList();
    }

    @Override
    public List<BookingResponse> findAllBookings() {
        List<Booking> list = bookingRepository.findAll();
        return list.stream()
                .map(booking -> BookingResponse.builder()
                        .id(booking.getId())
                        .courtName(booking.getCourt() != null ? booking.getCourt().getName() : null)
                        .userName(booking.getUser() != null ? booking.getUser().getUsername() : null)
                        .startTime(booking.getStartTime())
                        .endTime(booking.getEndTime())
                        .totalPrice(booking.getTotalPrice())
                        .status(booking.getStatus())
                        .note(booking.getNote())
                        .build())
                .toList();
    }

    private void validateBookingTime(LocalDateTime start, LocalDateTime end) {
        if (start.isAfter(end)) {
            throw new RuntimeException("Thời gian bắt đầu phải trước thời gian kết thúc");
        }
        if (start.isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Không thể đặt sân trong quá khứ");
        }
    }

    @Override
    public void checkOverlap(Long courtId, LocalDateTime start, LocalDateTime end, Long excludeBookingId) {
        List<Booking> overlaps = bookingRepository.findOverlappingBookings(courtId, start, end);
        if (excludeBookingId != null) {
            overlaps = overlaps.stream()
                    .filter(b -> !b.getId().equals(excludeBookingId))
                    .toList();
        }
        if (!overlaps.isEmpty()) {
            throw new RuntimeException("Khung giờ này đã có người đặt. Vui lòng chọn thời gian khác.");
        }
    }

    @Override
    public List<Booking> findBookingsByCourtIdAtDate(Long courtId, LocalDateTime start, LocalDateTime end) {
        return bookingRepository.findOverlappingBookings(courtId, start, end);
    }

    private void notifyStatusChange(Booking booking, BookingStatus previousStatus, BookingStatus currentStatus) {
        if (currentStatus == null || currentStatus == previousStatus) {
            return;
        }

        switch (currentStatus) {
            case CONFIRMED -> safeSendNotification(
                    booking,
                    NotificationType.BOOKING_CONFIRMED,
                    "Đơn đặt sân đã được xác nhận",
                    "Đơn đặt sân #" + booking.getId() + " đã được xác nhận. Vui lòng đến sân đúng giờ."
            );
            case CANCELLED -> safeSendNotification(
                    booking,
                    NotificationType.BOOKING_CANCELLED,
                    "Đơn đặt sân đã bị hủy",
                    "Đơn đặt sân #" + booking.getId() + " đã được hủy."
            );
            case COMPLETED -> safeSendNotification(
                    booking,
                    NotificationType.SYSTEM_ANNOUNCEMENT,
                    "Lịch đặt sân đã hoàn thành",
                    "Cảm ơn bạn đã sử dụng dịch vụ. Lịch đặt sân #" + booking.getId() + " đã hoàn thành."
            );
            case PENDING -> safeSendNotification(
                    booking,
                    NotificationType.SYSTEM_ANNOUNCEMENT,
                    "Đơn đặt sân đang chờ xác nhận",
                    "Trạng thái đơn đặt sân #" + booking.getId() + " đã chuyển về chờ xác nhận."
            );
            default -> {
            }
        }
    }

    private void safeSendNotification(Booking booking, NotificationType type, String title, String content) {
        try {
            NotificationRequest request = NotificationRequest.builder()
                    .userId(booking.getUser().getUserID())
                    .type(type)
                    .title(title)
                    .content(content)
                    .relatedBookingId(booking.getId())
                    .build();
            notificationService.sendNotification(request);
        } catch (Exception ex) {
            log.error("Failed to send booking notification. bookingId={}, type={}", booking.getId(), type, ex);
        }
    }

    private Double calculateTotalPrice(LocalDateTime start, LocalDateTime end, Double pricePerHour) {
        long totalMinutes = Duration.between(start, end).toMinutes();
        double totalHours = totalMinutes / 60.0;
        return totalHours * pricePerHour;
    }
}
