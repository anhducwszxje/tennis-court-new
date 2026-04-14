package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByBookingId(Long bookingId);

    List<Review> findTop10ByOrderByCreatedAtDesc();
    List<Review> findByCourtId(Long courtId);

    @Query("""
            SELECT AVG(r.rating) 
            FROM Review r
            WHERE r.court.id = :courtId
            GROUP BY r.court.id
            """)
    Double findAverageRatingByCourtId(@Param ("courtId") Long courtId);

    @Query("""
            SELECT COUNT(r)
            FROM Review r
            WHERE r.court.id = :courtId
            """)
    Long countReviewsByCourtId(@Param("courtId") Long courtId);
}
