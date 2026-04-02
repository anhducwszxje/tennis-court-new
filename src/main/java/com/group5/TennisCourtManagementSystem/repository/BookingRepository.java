package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Logic kiểm tra trùng: Tìm các booking có thời gian giao thoa với khung giờ mới
    // (S1 < E2) AND (E1 > S2)
    @Query("SELECT b FROM Booking b WHERE b.court.id = :courtId " +
            "AND b.status != 'CANCELLED' " +
            "AND (:startTime < b.endTime AND :endTime > b.startTime)")
    List<Booking> findOverlappingBookings(
            @Param("courtId") Long courtId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<Booking> findByUserUserID(long userId);

    @Query("SELECT b FROM Booking b WHERE b.status <> 'CANCELLED' AND b.startTime BETWEEN :fromTime AND :toTime")
    List<Booking> findUpcomingBookingsForReminder(
            @Param("fromTime") LocalDateTime fromTime,
            @Param("toTime") LocalDateTime toTime
    );
}