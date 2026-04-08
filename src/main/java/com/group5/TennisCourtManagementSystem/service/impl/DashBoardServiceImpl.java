package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.ReviewMapper;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.DashboardResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Review;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.ImageRepository;
import com.group5.TennisCourtManagementSystem.repository.ReviewRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import com.group5.TennisCourtManagementSystem.service.DashboardService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.WeekFields;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class DashBoardServiceImpl implements DashboardService {

    BookingRepository bookingRepository;
    ReviewRepository reviewRepository;
    UserRepository userRepository;
    ImageRepository imageRepository;
    ReviewMapper reviewMapper;

    @Override
    public DashboardResponse getDashboardStats(LocalDate start, LocalDate end) {
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        LocalDateTime startTime = start.atStartOfDay();
        LocalDateTime endTime = end.atTime(23, 59, 59);

        List<BookingStatus> allStatuses = List.of(
                BookingStatus.PENDING, 
                BookingStatus.CONFIRMED, 
                BookingStatus.COMPLETED, 
                BookingStatus.CANCELLED
        );
        List<Booking> allBookings = bookingRepository.findByStatusInAndStartTimeBetween(allStatuses, startTime, endTime);

        // 1. Tổng doanh thu (Chỉ tính những đơn đã thu tiền: COMPLETED)
        Double totalRevenue = allBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.COMPLETED)
                .mapToDouble(b -> b.getTotalPrice() == null ? 0.0 : b.getTotalPrice())
                .sum();

        // 2. Tổng booking tạo hôm nay
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(23, 59, 59);
        Long totalBookingToday = bookingRepository.countByCreatedAtBetween(todayStart, todayEnd);

        // 3. Tỉ lệ hoàn tất
        long completedCount = allBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.COMPLETED)
                .count();
        double completionRate = allBookings.isEmpty() ? 0.0 : (completedCount * 100.0 / allBookings.size());

        // 4. Tổng số user
        Long totalUsers = userRepository.count();

        return DashboardResponse.builder()
                .totalRevenue(totalRevenue)
                .totalBookingToday(totalBookingToday)
                .completionRate(Math.round(completionRate * 100.0) / 100.0)
                .totalUsers(totalUsers)
                .build();
    }

    @Override
    public List<BookingResponse> getRecentBookings() {
        return bookingRepository.findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(this::toBookingResponse)
                .toList();
    }

    @Override
    public List<ReviewResponse> getRecentReviews() {
        return reviewRepository.findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(this::toReviewResponse)
                .toList();
    }

    @Override
    public Map<String, Double> getRevenueChart(LocalDate start, LocalDate end, String period) {
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();
        if (period == null || period.isEmpty()) period = "DAY";

        LocalDateTime startTime = start.atStartOfDay();
        LocalDateTime endTime = end.atTime(23, 59, 59);

        List<Booking> completedBookings = bookingRepository.findByStatusInAndStartTimeBetween(
                List.of(BookingStatus.COMPLETED), startTime, endTime);

        Map<String, Double> chartData = new TreeMap<>();
        Function<Booking, String> groupFunction;

        switch (period.toUpperCase()) {
            case "MONTH" -> {
                DateTimeFormatter monthFormatter = DateTimeFormatter.ofPattern("yyyy-MM");
                groupFunction = b -> b.getStartTime().format(monthFormatter);
            }
            case "WEEK" -> {
                groupFunction = b -> {
                    int week = b.getStartTime().get(WeekFields.of(Locale.getDefault()).weekOfWeekBasedYear());
                    int year = b.getStartTime().get(WeekFields.of(Locale.getDefault()).weekBasedYear());
                    return year + "-W" + String.format("%02d", week);
                };
            }
            default -> {
                DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                groupFunction = b -> b.getStartTime().format(dayFormatter);
            }
        }

        completedBookings.stream()
                .collect(Collectors.groupingBy(groupFunction,
                        Collectors.summingDouble(b -> b.getTotalPrice() == null ? 0.0 : b.getTotalPrice())))
                .forEach(chartData::put);

        return chartData;
    }

    @Override
    public String getTopCourt(LocalDate start, LocalDate end) {
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        LocalDateTime startTime = start.atStartOfDay();
        LocalDateTime endTime = end.atTime(23, 59, 59);

        List<Booking> completedBookings = bookingRepository.findByStatusInAndStartTimeBetween(
                List.of(BookingStatus.COMPLETED), startTime, endTime);

        return completedBookings.stream()
                .collect(Collectors.groupingBy(b -> b.getCourt().getName(), Collectors.counting()))
                .entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey).orElse("N/A");
    }

    private BookingResponse toBookingResponse(Booking b) {
        return BookingResponse.builder()
                .id(b.getId())
                .courtName(b.getCourt().getName())
                .userName(b.getUser().getUsername())
                .startTime(b.getStartTime())
                .endTime(b.getEndTime())
                .totalPrice(b.getTotalPrice())
                .status(b.getStatus())
                .note(b.getNote())
                .build();
    }

    private ReviewResponse toReviewResponse(Review r) {
        ReviewResponse response = reviewMapper.toReviewResponse(r);
        List<String> imagePaths = imageRepository.findByEntityTypeAndEntityId("REVIEW", r.getId())
                .stream()
                .map(img -> img.getUrl())
                .toList();
        response.setImagePaths(imagePaths);
        return response;
    }
}
