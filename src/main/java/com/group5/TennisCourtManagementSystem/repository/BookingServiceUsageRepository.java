package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.BookingServiceUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookingServiceUsageRepository extends JpaRepository<BookingServiceUsage, Long> {
    List<BookingServiceUsage> findByBookingIdOrderByRecordedAtAsc(Long bookingId);

    Optional<BookingServiceUsage> findByIdAndBookingId(Long id, Long bookingId);

    @Modifying
    @Query("UPDATE BookingServiceUsage b SET b.extraService = null WHERE b.extraService.id = :serviceId")
    void detachExtraService(@Param("serviceId") Long serviceId);
}
