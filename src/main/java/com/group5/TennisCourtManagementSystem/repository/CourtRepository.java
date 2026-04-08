package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Court;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourtRepository extends JpaRepository<Court, Long> {
    
    List<Court> findByNameContainingIgnoreCase(String name);

    List<Court> findBySurfaceType(String surfaceType);

    // Public: chỉ sân chưa bảo trì + ko xóa
    List<Court> findByIsActiveTrueAndIsDeletedFalse();

    List<Court> findByNameContainingIgnoreCaseAndIsActiveTrueAndIsDeletedFalse(String name);

    List<Court> findBySurfaceTypeAndIsActiveTrueAndIsDeletedFalse(String surfaceType);

    // Admin: all sân
    List<Court> findByIsDeletedFalse();

    // Stats
    long countByIsDeletedFalse();
    long countByIsActiveTrueAndIsDeletedFalse();
    long countByIsActiveFalseAndIsDeletedFalse();
}
