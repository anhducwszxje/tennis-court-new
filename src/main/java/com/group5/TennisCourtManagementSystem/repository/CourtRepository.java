package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Court;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourtRepository extends JpaRepository<Court, Long> {
    List<Court> findByNameContainingIgnoreCase(String name);
    List<Court> findBySurfaceType(String surfaceType);

    @Query("SELECT c FROM Court c WHERE " +
           "(:name IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
           "(:surfaceTypes IS NULL OR c.surfaceType IN :surfaceTypes) AND " +
           "(:minPrice IS NULL OR c.pricePerHour >= :minPrice) AND " +
           "(:maxPrice IS NULL OR c.pricePerHour <= :maxPrice)")
    List<Court> findCourtsByCriteria(@Param("name") String name,
                                     @Param("surfaceTypes") List<String> surfaceTypes,
                                     @Param("minPrice") Double minPrice,
                                     @Param("maxPrice") Double maxPrice);
}
