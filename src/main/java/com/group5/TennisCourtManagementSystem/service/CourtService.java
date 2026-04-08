package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.entity.Court;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface CourtService {
    
    List<Court> getAllCourts();
    
    Optional<Court> getCourtById(Long id);
    
    Court createCourt(Court court, List<MultipartFile> imageFiles);
    
    Court updateCourt(Long id, Court courtDetails, List<MultipartFile> imageFiles);
    
    void deleteCourt(Long id);

    Court toggleActive(Long id);
    
    List<Court> searchCourts(String keyword);
    
    List<Court> filterBySurface(String surfaceType);
    
    List<Court> filterCourts(String name, List<String> surfaceTypes, Double minPrice, Double maxPrice);

    List<Court> getAllCourtsAdmin();

    Map<String, Long> getCourtStats();
}
