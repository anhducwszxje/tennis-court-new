package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Logic kiểm tra trùng: Tìm các booking có thời gian giao thoa với khung giờ mới
    @Query("SELECT b FROM Booking b WHERE b.court.id = :courtId " +
            "AND b.status != 'CANCELLED' " +
            "AND (:startTime < b.endTime AND :endTime > b.startTime)")
    List<Booking> findOverlappingBookings(
            @Param("courtId") Long courtId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    @Query("SELECT b FROM Booking b WHERE b.status <> 'CANCELLED' " +
            "AND (:startTime < b.endTime AND :endTime > b.startTime)")
    List<Booking> findOverlappingBookingsInRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<Booking> findByUserUserID(long userId);

    List<Booking> findByStatusInAndStartTimeBetween(List<BookingStatus> statuses, LocalDateTime start, LocalDateTime end);

    List<Booking> findByStatusInAndCreatedAtBetween(List<BookingStatus> statuses, LocalDateTime start, LocalDateTime end);

    long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    List<Booking> findTop10ByOrderByCreatedAtDesc();

    Optional<Booking> findTopByOrderByStartTimeAsc();

    long countByStatusAndStartTimeBetween(BookingStatus status, LocalDateTime start, LocalDateTime end);

    List<Booking> findByStatus(BookingStatus status);

    List<Booking> findByUserAndStatusIn(com.group5.TennisCourtManagementSystem.entity.User user, List<BookingStatus> statuses);

    @Query("SELECT b FROM Booking b ORDER BY b.createdAt DESC")
    List<Booking> findTopRecentBookings(Pageable pageable);

        @Query("SELECT b FROM Booking b WHERE b.status <> 'CANCELLED' AND b.startTime BETWEEN :fromTime AND :toTime")
        List<Booking> findUpcomingBookingsForReminder(
                        @Param("fromTime") LocalDateTime fromTime,
                        @Param("toTime") LocalDateTime toTime
        );
}
