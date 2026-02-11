package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.entity.Court;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

public interface CourtService {
    
    List<Court> getAllCourts();
    
    Optional<Court> getCourtById(Long id);
    
    Court createCourt(Court court, MultipartFile imageFile);
    
    Court updateCourt(Long id, Court courtDetails, MultipartFile imageFile);
    
    void deleteCourt(Long id);
    
    List<Court> searchCourts(String keyword);
    
    List<Court> filterBySurface(String surfaceType);
    
    List<Court> filterCourts(String name, List<String> surfaceTypes, Double minPrice, Double maxPrice);
}
