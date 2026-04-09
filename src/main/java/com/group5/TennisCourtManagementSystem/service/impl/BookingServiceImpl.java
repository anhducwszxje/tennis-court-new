package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.BookingService;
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
    PromotionService promotionService;

    // Tạo mới một đơn đặt sân (có hỗ trợ promotion)
    @Transactional
    public Booking createBooking(String username, Long courtId, LocalDateTime start, LocalDateTime end,
            String note, String promotionCode) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng với tên: " + username));

        Court court = courtRepository.findById(courtId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sân với ID: " + courtId));

        validateBookingTime(start, end);

        // Kiểm tra trùng lịch
        checkOverlap(courtId, start, end, null);

        Double totalPrice = calculateTotalPrice(start, end, court.getPricePerHour());

        Booking booking = Booking.builder()
                .user(user)
                .court(court)
                .startTime(start)
                .endTime(end)
                .totalPrice(totalPrice)
                .status(BookingStatus.PENDING)
                .note(note)
                .build();

        booking = bookingRepository.save(booking);

        // Áp dụng khuyến mãi nếu có (cả code nhập tay và auto-apply)
        try {
            promotionService.applyPromotionToBooking(booking.getId(), promotionCode);
            // Reload lại booking sau khi áp promotion (giá đã được cập nhật)
            booking = bookingRepository.findById(booking.getId()).orElse(booking);
        } catch (AppException e) {
            // Nếu promotion không hợp lệ, vẫn giữ nguyên booking không có promotion
            log.warn("Apply promotion skipped for bookingId={}: {}", booking.getId(), e.getMessage());
        }

        return booking;
    }

    // Cập nhật thông tin đặt sân (Sửa booking)
    @Transactional
    public Booking updateBooking(Long bookingId, Long courtId, LocalDateTime start, LocalDateTime end,
            String note, BookingStatus status) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân để cập nhật"));

        // Không cho phép sửa nếu đơn đã hoàn thành hoặc đã hủy
        if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Không thể chỉnh sửa đơn đặt sân đã hoàn thành hoặc đã hủy");
        }

        // Cập nhật Sân nếu có thay đổi
        if (courtId != null && !booking.getCourt().getId().equals(courtId)) {
            Court newCourt = courtRepository.findById(courtId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy sân mới"));
            booking.setCourt(newCourt);
        }

        // Cập nhật thời gian và kiểm tra trùng lịch
        if (start != null && end != null) {
            validateBookingTime(start, end);
            checkOverlap(booking.getCourt().getId(), start, end, bookingId);

            booking.setStartTime(start);
            booking.setEndTime(end);

            // Tính lại tiền
            Double newTotalPrice = calculateTotalPrice(start, end, booking.getCourt().getPricePerHour());
            booking.setTotalPrice(newTotalPrice);
        }

        // Cập nhật các thông tin khác
        if (note != null)
            booking.setNote(note);
        if (status != null)
            booking.setStatus(status);

        return bookingRepository.save(booking);
    }

    // Lấy lịch sử đặt sân của một người dùng
    public List<Booking> getMyHistory(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng với tên: " + username));
        return bookingRepository.findByUserUserID(user.getUserID());
    }

    // Tìm Booking từ ID
    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân"));
    }

    // Tìm Booking từ courtId (7 ngày tới)
    public List<Booking> getBookingsByCourtId(Long courtId) {
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusHours(24 * 7);
        List<Booking> bookings = bookingRepository.findOverlappingBookings(courtId, startTime, endTime);

        if (bookings.isEmpty()) {
            throw new RuntimeException("Không tìm thấy đơn đặt sân");
        }

        return bookings;
    }

    // Hủy đơn đặt sân
    @Transactional
    public Booking cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân"));

        if (LocalDateTime.now().plusHours(24).isAfter(booking.getStartTime())) {
            throw new RuntimeException("Chỉ có thể hủy sân trước 24 giờ so với giờ bắt đầu");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return bookingRepository.save(booking);
    }

    // Xác nhận đơn đặt sân
    @Transactional
    public Booking confirmBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân"));

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Chỉ có thể xác nhận đơn đang chờ xử lý");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking bookingCompleted(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân"));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException("Chỉ có thể xác nhận đơn đang chờ xử lý");
        }

        booking.setStatus(BookingStatus.COMPLETED);
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking bookingPending(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn đặt sân"));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException("Chỉ có thể xác nhận đơn đang chờ xử lý");
        }

        booking.setStatus(BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    @Override
    public List<BookingResponse> findNearestBookings() {
        Pageable pageable = PageRequest.of(0, 10);
        List<Booking> list = bookingRepository.findTopRecentBookings(pageable);

        List<BookingResponse> result = list.stream()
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
        return result;
    }
    @Override
    public List<BookingResponse> findBookingByStatus(BookingStatus status) {
        List<Booking> list = bookingRepository.findByStatus(status);
        List<BookingResponse> result = list.stream()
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
        return result;
    }

    @Override
    public List<BookingResponse> findAllBookings() {
        List<Booking> list = bookingRepository.findAll();
        List<BookingResponse> result = list.stream()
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
        return result;
    }


    private void validateBookingTime(LocalDateTime start, LocalDateTime end) {
        if (start.isAfter(end)) {
            throw new RuntimeException("Thời gian bắt đầu phải trước thời gian kết thúc");
        }
        if (start.isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Không thể đặt sân trong quá khứ");
        }
    }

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

    public List<Booking> findBookingsByCourtIdAtDate(Long courtId, LocalDateTime start, LocalDateTime end) {
        return bookingRepository.findOverlappingBookings(courtId, start, end);
    }

    private Double calculateTotalPrice(LocalDateTime start, LocalDateTime end, Double pricePerHour) {
        long totalMinutes = Duration.between(start, end).toMinutes();
        double totalHours = totalMinutes / 60.0;
        return totalHours * pricePerHour;
    }
}
