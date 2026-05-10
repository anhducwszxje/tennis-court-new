package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.NotificationRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.config.LateCheckoutConfig;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.BookingServiceUsage;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.NotificationType;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.BookingServiceUsageRepository;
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

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import com.group5.TennisCourtManagementSystem.entity.ExtraService;
import com.group5.TennisCourtManagementSystem.repository.ExtraServiceRepository;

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
    ExtraServiceRepository extraServiceRepository;
    BookingServiceUsageRepository bookingServiceUsageRepository;
    LateCheckoutConfig lateCheckoutConfig;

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


        booking.setStatus(BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    @Override
    @Transactional
    public Booking checkinBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_REOPEN);
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_COMPLETED);
        }

        if (Boolean.TRUE.equals(booking.getCheckinStatus())) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_CHECKIN);
        }

        booking.setCheckinStatus(true);

        // Nếu muốn khi check-in thì tự chuyển sang CONFIRMED
        if (booking.getStatus() == BookingStatus.PENDING) {
            booking.setStatus(BookingStatus.CONFIRMED);
        }

        return bookingRepository.save(booking);
    }

    @Override
    @Transactional
    public Booking checkoutBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_REOPEN);
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_COMPLETED);
        }

        if (!Boolean.TRUE.equals(booking.getCheckinStatus())) {
            throw new AppException(ErrorCode.BOOKING_CHECKIN_BEFORE_CHECKOUT);
        }

        if (Boolean.TRUE.equals(booking.getCheckoutStatus())) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_CHECKOUT);
        }

        LocalDateTime actualCheckoutTime = LocalDateTime.now();
        BigDecimal penalty = calculateLateCheckoutPenalty(booking, actualCheckoutTime);
        long lateMinutes = calculateLateMinutes(booking.getEndTime(), actualCheckoutTime);

        booking.setActualCheckoutTime(actualCheckoutTime);
        booking.setLateCheckoutPenalty(penalty);
        booking.setLateCheckoutMinutes((int) Math.max(lateMinutes, 0));

        if (penalty.compareTo(BigDecimal.ZERO) > 0) {
            log.info("Late checkout penalty applied: bookingId={}, lateMinutes={}, penalty={}",
                    bookingId, lateMinutes, penalty);
        }

        booking.setCheckoutStatus(true);
        booking.setStatus(BookingStatus.COMPLETED);

        Booking saved = bookingRepository.save(booking);
        notifyStatusChange(saved, null, BookingStatus.COMPLETED);
        return saved;
    }

    @Override
    @Transactional
    public Booking updateCheckinStatus(Long bookingId, Boolean checkinStatus) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_REOPEN);
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_COMPLETED);
        }

        if (Boolean.TRUE.equals(booking.getCheckinStatus())) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_CHECKIN);
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime checkinOpenTime = booking.getStartTime().minusMinutes(5);
        LocalDateTime checkinCloseTime = booking.getStartTime().plusMinutes(10);

        if (now.isBefore(checkinOpenTime) || now.isAfter(checkinCloseTime)) {
            throw new AppException(ErrorCode.OUT_TIME_CHECKIN);
        }

        booking.setCheckinStatus(Boolean.TRUE.equals(checkinStatus));
        return bookingRepository.save(booking);
    }

    @Override
    @Transactional
    public Booking updateCheckoutStatus(Long bookingId, Boolean checkoutStatus) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new AppException(ErrorCode.BOOKING_CANNOT_REOPEN);
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_COMPLETED);
        }

        if (!Boolean.TRUE.equals(booking.getCheckinStatus())) {
            throw new AppException(ErrorCode.BOOKING_CHECKIN_BEFORE_CHECKOUT);
        }

        if (Boolean.TRUE.equals(booking.getCheckoutStatus())) {
            throw new AppException(ErrorCode.BOOKING_ALREADY_CHECKOUT);
        }

        if (Boolean.TRUE.equals(checkoutStatus)) {
            LocalDateTime actualCheckoutTime = LocalDateTime.now();
            BigDecimal penalty = calculateLateCheckoutPenalty(booking, actualCheckoutTime);
            long lateMinutes = calculateLateMinutes(booking.getEndTime(), actualCheckoutTime);

            booking.setActualCheckoutTime(actualCheckoutTime);
            booking.setLateCheckoutPenalty(penalty);
            booking.setLateCheckoutMinutes((int) Math.max(lateMinutes, 0));

            if (penalty.compareTo(BigDecimal.ZERO) > 0) {
                log.info("Late checkout penalty applied: bookingId={}, lateMinutes={}, penalty={}",
                        bookingId, lateMinutes, penalty);
            }
        }

        booking.setCheckoutStatus(Boolean.TRUE.equals(checkoutStatus));
        booking.setStatus(BookingStatus.COMPLETED);

        Booking saved = bookingRepository.save(booking);
        notifyStatusChange(saved, null, BookingStatus.COMPLETED);
        return saved;
    }

        @Override
        public List<BookingServiceUsage> getServiceUsages(Long bookingId) {
        if (!bookingRepository.existsById(bookingId)) {
            throw new AppException(ErrorCode.BOOKING_NOT_FOUND);
        }
        return bookingServiceUsageRepository.findByBookingIdOrderByRecordedAtAsc(bookingId);
        }

        @Override
        @Transactional
        public BookingServiceUsage addServiceUsage(Long bookingId, Long extraServiceId, Double unitPrice, Integer quantity, String note, String recordedBy) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        validateBookingServiceUsageWritable(booking);

        ExtraService extraService = extraServiceRepository.findById(extraServiceId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy mặt hàng dịch vụ"));

        double finalUnitPrice = unitPrice != null && unitPrice > 0 ? unitPrice : (extraService.getPrice() == null ? 0D : extraService.getPrice());
        int finalQuantity = quantity != null && quantity > 0 ? quantity : 1;

        List<BookingServiceUsage> currentUsages = bookingServiceUsageRepository.findByBookingIdOrderByRecordedAtAsc(bookingId);
        for (BookingServiceUsage existingUsage : currentUsages) {
            if (existingUsage.getExtraService() != null && existingUsage.getExtraService().getId().equals(extraServiceId)) {
                existingUsage.setQuantity(existingUsage.getQuantity() + finalQuantity);
                existingUsage.setLineTotal(existingUsage.getUnitPrice() * existingUsage.getQuantity());
                if (note != null && !note.trim().isEmpty()) {
                    if (existingUsage.getNote() == null || existingUsage.getNote().trim().isEmpty()) {
                        existingUsage.setNote(note);
                    } else {
                        existingUsage.setNote(existingUsage.getNote() + " | " + note);
                    }
                }
                return bookingServiceUsageRepository.save(existingUsage);
            }
        }

        BookingServiceUsage usage = BookingServiceUsage.builder()
            .booking(booking)
            .extraService(extraService)
            .serviceNameSnapshot(extraService.getName())
            .unitPrice(finalUnitPrice)
            .quantity(finalQuantity)
            .lineTotal(finalUnitPrice * finalQuantity)
            .recordedBy(recordedBy)
            .note(note)
            .build();

        return bookingServiceUsageRepository.save(usage);
        }

        @Override
        @Transactional
        public BookingServiceUsage updateServiceUsage(Long bookingId, Long usageId, Double unitPrice, Integer quantity, String note, String recordedBy) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        validateBookingServiceUsageWritable(booking);

        BookingServiceUsage usage = bookingServiceUsageRepository.findByIdAndBookingId(usageId, bookingId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy dòng dịch vụ phát sinh"));

        double finalUnitPrice = unitPrice != null && unitPrice > 0 ? unitPrice : usage.getUnitPrice();
        int finalQuantity = quantity != null && quantity > 0 ? quantity : usage.getQuantity();

        usage.setUnitPrice(finalUnitPrice);
        usage.setQuantity(finalQuantity);
        usage.setLineTotal(finalUnitPrice * finalQuantity);
        usage.setNote(note);
        usage.setRecordedBy(recordedBy);

        return bookingServiceUsageRepository.save(usage);
        }

        @Override
        @Transactional
        public void deleteServiceUsage(Long bookingId, Long usageId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        validateBookingServiceUsageWritable(booking);

        BookingServiceUsage usage = bookingServiceUsageRepository.findByIdAndBookingId(usageId, bookingId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy dòng dịch vụ phát sinh"));

        bookingServiceUsageRepository.delete(usage);
        }

    @Override
    public List<BookingResponse> findNearestBookings() {
        Pageable pageable = PageRequest.of(0, 10);
        List<Booking> list = bookingRepository.findTopRecentBookings(pageable);

        return list.stream()
                .map(this::toBookingResponse)
                .toList();
    }

    @Override
    public List<BookingResponse> findBookingByStatus(BookingStatus status) {
        List<Booking> list = bookingRepository.findByStatus(status);
        return list.stream()
                .map(this::toBookingResponse)
                .toList();
    }

    @Override
    public List<BookingResponse> findAllBookings() {
        List<Booking> list = bookingRepository.findAll();
        return list.stream()
                .map(this::toBookingResponse)
                .toList();
    }

    private BookingResponse toBookingResponse(Booking booking) {
        List<BookingServiceUsage> usages = bookingServiceUsageRepository.findByBookingIdOrderByRecordedAtAsc(booking.getId());

        List<String> serviceNames = usages.isEmpty()
                ? (booking.getServices() != null ? booking.getServices().stream().map(ExtraService::getName).toList() : new ArrayList<>())
                : usages.stream().map(BookingServiceUsage::getServiceNameSnapshot).toList();

        double servicesPrice = usages.isEmpty()
                ? (booking.getServices() != null
                        ? booking.getServices().stream().mapToDouble(s -> s.getPrice() == null ? 0D : s.getPrice()).sum()
                        : 0D)
                : usages.stream().mapToDouble(u -> u.getLineTotal() == null ? 0D : u.getLineTotal()).sum();

        return BookingResponse.builder()
                .id(booking.getId())
                .courtName(booking.getCourt() != null ? booking.getCourt().getName() : null)
                .userName(booking.getUser() != null ? booking.getUser().getUsername() : null)
                .startTime(booking.getStartTime())
                .endTime(booking.getEndTime())
                .totalPrice(booking.getTotalPrice())
                .status(booking.getStatus())
                .note(booking.getNote())
                .checkinStatus(booking.getCheckinStatus())
                .checkoutStatus(booking.getCheckoutStatus())
                .services(serviceNames)
                .servicesPrice(servicesPrice)
                .lateCheckoutPenalty(booking.getLateCheckoutPenalty())
                .lateCheckoutMinutes(booking.getLateCheckoutMinutes())
                .actualCheckoutTime(booking.getActualCheckoutTime())
                .build();
    }

    private void validateBookingTime(LocalDateTime start, LocalDateTime end) {
        if (start.isAfter(end)) {
            throw new RuntimeException("Thời gian bắt đầu phải trước thời gian kết thúc");
        }
        if (start.isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Không thể đặt sân trong quá khứ");
        }
    }

    private void validateBookingServiceUsageWritable(Booking booking) {
        if (!Boolean.TRUE.equals(booking.getCheckinStatus())) {
            throw new RuntimeException("Chỉ được cập nhật dịch vụ sau khi check-in");
        }
        if (Boolean.TRUE.equals(booking.getCheckoutStatus()) || booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Booking đã checkout, không thể cập nhật dịch vụ");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking đã hủy, không thể cập nhật dịch vụ");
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


    private BigDecimal calculateLateCheckoutPenalty(Booking booking, LocalDateTime actualCheckoutTime) {
        if (booking.getEndTime() == null || actualCheckoutTime == null) {
            return BigDecimal.ZERO;
        }

        long lateMinutes = calculateLateMinutes(booking.getEndTime(), actualCheckoutTime);

        // Không trễ hoặc trong thời gian ân hạn
        if (lateMinutes <= lateCheckoutConfig.getGraceMinutes()) {
            return BigDecimal.ZERO;
        }

        // Giá sân theo giờ
        Double pricePerHour = booking.getCourt() != null ? booking.getCourt().getPricePerHour() : null;
        if (pricePerHour == null || pricePerHour <= 0) {
            log.warn("Court pricePerHour is null or 0 for bookingId={}, no penalty applied", booking.getId());
            return BigDecimal.ZERO;
        }

        int roundingUnit = lateCheckoutConfig.getRoundingUnitMinutes();
        double multiplier = lateCheckoutConfig.getPenaltyRateMultiplier();

        long billableMinutes = lateMinutes - lateCheckoutConfig.getGraceMinutes();
        long billableBlocks = (long) Math.ceil((double) billableMinutes / roundingUnit);

        // Mỗi block = giá của (roundingUnit phút)
        BigDecimal pricePerBlock = BigDecimal.valueOf(pricePerHour)
                .multiply(BigDecimal.valueOf(roundingUnit))
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

        BigDecimal penalty = pricePerBlock
                .multiply(BigDecimal.valueOf(billableBlocks))
                .multiply(BigDecimal.valueOf(multiplier))
                .setScale(0, RoundingMode.HALF_UP);

        log.debug("Penalty calc: bookingId={}, lateMin={}, billableMin={}, blocks={}, pricePerBlock={}, rate={}, penalty={}",
                booking.getId(), lateMinutes, billableMinutes, billableBlocks, pricePerBlock, multiplier, penalty);

        return penalty;
    }


    private long calculateLateMinutes(LocalDateTime endTime, LocalDateTime actualCheckoutTime) {
        if (actualCheckoutTime == null || endTime == null) return 0;
        long minutes = Duration.between(endTime, actualCheckoutTime).toMinutes();
        return Math.max(minutes, 0);
    }
}
