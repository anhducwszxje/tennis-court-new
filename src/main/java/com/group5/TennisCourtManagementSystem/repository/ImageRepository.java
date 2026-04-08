package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Image;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImageRepository extends JpaRepository<Image, Long> {
    List<Image> findByEntityTypeAndEntityId(String entityType, Long entityId);

    void deleteAllByEntityTypeAndEntityId(String entityType, Long entityId);
}

