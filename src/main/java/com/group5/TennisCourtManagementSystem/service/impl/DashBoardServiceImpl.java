package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.ReviewMapper;
import com.group5.TennisCourtManagementSystem.DTO.response.BookingResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.DashboardResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Review;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.ImageRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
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
    PaymentRepository paymentRepository;
    ReviewMapper reviewMapper;

    @Override
    public DashboardResponse getDashboardStats(LocalDate start, LocalDate end) {
        LocalDate[] range = resolveDateRange(start, end);
        start = range[0];
        end = range[1];

        LocalDateTime startTime = start.atStartOfDay();
        LocalDateTime endTime = end.atTime(23, 59, 59);

        List<BookingStatus> allStatuses = List.of(
                BookingStatus.PENDING,
                BookingStatus.CONFIRMED,
                BookingStatus.COMPLETED,
                BookingStatus.CANCELLED
        );
        List<Booking> allBookings = bookingRepository.findByStatusInAndCreatedAtBetween(allStatuses, startTime, endTime);

        Double totalRevenue = allBookings.stream()
                .filter(this::isSuccessfulBooking)
                .mapToDouble(b -> b.getTotalPrice() == null ? 0.0 : b.getTotalPrice())
                .sum();

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(23, 59, 59);
        Long totalBookingToday = bookingRepository.countByCreatedAtBetween(todayStart, todayEnd);

        long successfulCount = allBookings.stream()
                .filter(this::isSuccessfulBooking)
                .count();
        double completionRate = allBookings.isEmpty() ? 0.0 : (successfulCount * 100.0 / allBookings.size());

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
        LocalDate[] range = resolveDateRange(start, end);
        start = range[0];
        end = range[1];
        if (period == null || period.isEmpty()) {
            period = "DAY";
        }

        LocalDateTime startTime = start.atStartOfDay();
        LocalDateTime endTime = end.atTime(23, 59, 59);

        List<BookingStatus> allStatuses = List.of(
                BookingStatus.PENDING,
                BookingStatus.CONFIRMED,
                BookingStatus.COMPLETED,
                BookingStatus.CANCELLED
        );

        List<Booking> successfulBookings = bookingRepository.findByStatusInAndCreatedAtBetween(
                        allStatuses, startTime, endTime)
                .stream()
                .filter(this::isSuccessfulBooking)
                .toList();

        Map<String, Double> chartData = new TreeMap<>();
        Function<Booking, String> groupFunction;

        switch (period.toUpperCase()) {
            case "MONTH" -> {
                DateTimeFormatter monthFormatter = DateTimeFormatter.ofPattern("yyyy-MM");
                groupFunction = b -> b.getCreatedAt().format(monthFormatter);
            }
            case "WEEK" -> {
                groupFunction = b -> {
                    int week = b.getCreatedAt().get(WeekFields.of(Locale.getDefault()).weekOfWeekBasedYear());
                    int year = b.getCreatedAt().get(WeekFields.of(Locale.getDefault()).weekBasedYear());
                    return year + "-W" + String.format("%02d", week);
                };
            }
            default -> {
                DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                groupFunction = b -> b.getCreatedAt().format(dayFormatter);
            }
        }

        successfulBookings.stream()
                .collect(Collectors.groupingBy(groupFunction,
                        Collectors.summingDouble(b -> b.getTotalPrice() == null ? 0.0 : b.getTotalPrice())))
                .forEach(chartData::put);

        return chartData;
    }

    @Override
    public String getTopCourt(LocalDate start, LocalDate end) {
        LocalDate[] range = resolveDateRange(start, end);
        start = range[0];
        end = range[1];

        LocalDateTime startTime = start.atStartOfDay();
        LocalDateTime endTime = end.atTime(23, 59, 59);

        List<BookingStatus> allStatuses = List.of(
                BookingStatus.PENDING,
                BookingStatus.CONFIRMED,
                BookingStatus.COMPLETED,
                BookingStatus.CANCELLED
        );

        // Best seller: court that is booked the most (regardless of payment), excluding cancelled bookings.
        // If counts are tied, pick the one with higher average rating.
        List<Booking> countedBookings = bookingRepository.findByStatusInAndCreatedAtBetween(
                        allStatuses, startTime, endTime)
                .stream()
                .filter(b -> b != null && b.getStatus() != BookingStatus.CANCELLED)
                .toList();

        Map<Long, String> courtNamesById = countedBookings.stream()
                .map(Booking::getCourt)
                .filter(court -> court != null && court.getId() != null && court.getName() != null)
                .collect(Collectors.toMap(
                        court -> court.getId(),
                        court -> court.getName(),
                        (a, b) -> a
                ));

        Map<Long, Long> countsByCourtId = countedBookings.stream()
                .filter(b -> b.getCourt() != null && b.getCourt().getId() != null)
                .collect(Collectors.groupingBy(b -> b.getCourt().getId(), Collectors.counting()));

        if (countsByCourtId.isEmpty()) {
            return "N/A";
        }

        long maxCount = countsByCourtId.values().stream()
                .mapToLong(Long::longValue)
                .max()
                .orElse(0L);

        List<Long> candidates = countsByCourtId.entrySet().stream()
                .filter(e -> e.getValue() == maxCount)
                .map(Map.Entry::getKey)
                .toList();

        Long bestCourtId = candidates.stream()
                .max((a, b) -> {
                    double avgA = safeAverageRating(a);
                    double avgB = safeAverageRating(b);
                    int cmp = Double.compare(avgA, avgB);
                    if (cmp != 0) {
                        return cmp;
                    }
                    // deterministic fallback when both count and avg are tied
                    return Long.compare(b, a);
                })
                .orElse(candidates.get(0));

        return courtNamesById.getOrDefault(bestCourtId, "N/A");
    }

    private double safeAverageRating(Long courtId) {
        if (courtId == null) {
            return 0.0;
        }
        Double avg = reviewRepository.findAverageRatingByCourtId(courtId);
        return avg == null ? 0.0 : avg;
    }

    private LocalDate[] resolveDateRange(LocalDate start, LocalDate end) {
        if (start == null) {
            start = bookingRepository.findTopByOrderByStartTimeAsc()
                    .map(b -> b.getCreatedAt() != null ? b.getCreatedAt() : b.getStartTime())
                    .map(LocalDateTime::toLocalDate)
                    .orElse(LocalDate.now().minusDays(30));
        }
        if (end == null) {
            end = LocalDate.now();
        }
        if (end.isBefore(start)) {
            LocalDate tmp = start;
            start = end;
            end = tmp;
        }
        return new LocalDate[]{start, end};
    }

    private boolean isSuccessfulBooking(Booking booking) {
        if (booking == null || booking.getStatus() == BookingStatus.CANCELLED) {
            return false;
        }
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            return true;
        }
        if (booking.getId() == null) {
            return false;
        }
        return paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(booking.getId())
                .map(payment -> payment.getStatus() == PaymentStatus.PAID)
                .orElse(false);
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
