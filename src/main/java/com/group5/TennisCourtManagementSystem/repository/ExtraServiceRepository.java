package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.ExtraService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExtraServiceRepository extends JpaRepository<ExtraService, Long> {
    List<ExtraService> findByActiveTrue();

    @Modifying
    @Query(value = "DELETE FROM booking_extra_services WHERE extra_service_id = :serviceId", nativeQuery = true)
    void deleteBookingServiceLinks(@Param("serviceId") Long serviceId);
}
