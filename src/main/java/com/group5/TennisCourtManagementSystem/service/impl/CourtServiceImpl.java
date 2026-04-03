package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.Image;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import com.group5.TennisCourtManagementSystem.service.CourtService;
import com.group5.TennisCourtManagementSystem.service.UploadFileService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class CourtServiceImpl implements CourtService {
    
    CourtRepository courtRepository;
    UploadFileService uploadFileService;

    @Override
    public List<Court> getAllCourts() {
        log.debug("Fetching all courts");
        return courtRepository.findAll();
    }

    @Override
    public Optional<Court> getCourtById(Long id) {
        log.debug("Fetching court with id: {}", id);
        return courtRepository.findById(id);
    }

    @Override
    public Court createCourt(Court court, MultipartFile imageFile) {
        log.info("Creating new court: {}", court.getName());
        
        if (imageFile != null && !imageFile.isEmpty()) {
            String imageUrl = uploadFileService.uploadCourtImage(imageFile);
            if (imageUrl != null) {
                Image img = Image.builder()
                        .url(imageUrl)
                        .entityType("COURT")
                        .mediaType("IMAGE")
                        .build();
                court.setImages(new java.util.ArrayList<>(java.util.List.of(img)));
                log.debug("Image saved for court: {}", imageUrl);
            }
        }
        
        Court savedCourt = courtRepository.save(court);
        log.info("Court created successfully with id: {}", savedCourt.getId());
        return savedCourt;
    }

    @Override
    public Court updateCourt(Long id, Court courtDetails, MultipartFile imageFile) {
        log.info("Updating court with id: {}", id);
        
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Court not found with id: {}", id);
                    return new AppException(ErrorCode.COURT_NOT_FOUND);
                });
        
        court.setName(courtDetails.getName());
        court.setDescription(courtDetails.getDescription());
        court.setAddress(courtDetails.getAddress());
        court.setPricePerHour(courtDetails.getPricePerHour());
        court.setSurfaceType(courtDetails.getSurfaceType());
        court.setIsActive(courtDetails.getIsActive());

        if (imageFile != null && !imageFile.isEmpty()) {
            String imageUrl = uploadFileService.uploadCourtImage(imageFile);
            if (imageUrl != null) {
                Image img = Image.builder()
                        .url(imageUrl)
                        .entityType("COURT")
                        .mediaType("IMAGE")
                        .build();
                if (court.getImages() == null) {
                    court.setImages(new java.util.ArrayList<>());
                }
                court.getImages().add(img);
                log.debug("Image updated for court: {}", imageUrl);
            }
        }

        Court updatedCourt = courtRepository.save(court);
        log.info("Court updated successfully with id: {}", updatedCourt.getId());
        return updatedCourt;
    }

    @Override
    public void deleteCourt(Long id) {
        log.info("Deleting court with id: {}", id);
        
        if (!courtRepository.existsById(id)) {
            log.warn("Attempted to delete non-existent court with id: {}", id);
            throw new AppException(ErrorCode.COURT_NOT_FOUND);
        }
        
        courtRepository.deleteById(id);
        log.info("Court deleted successfully with id: {}", id);
    }

    @Override
    public List<Court> searchCourts(String keyword) {
        log.debug("Searching courts with keyword: {}", keyword);
        return courtRepository.findByNameContainingIgnoreCase(keyword);
    }

    @Override
    public List<Court> filterBySurface(String surfaceType) {
        log.debug("Filtering courts by surface type: {}", surfaceType);
        return courtRepository.findBySurfaceType(surfaceType);
    }
    
    @Override
    public List<Court> filterCourts(String name, List<String> surfaceTypes, Double minPrice, Double maxPrice) {
        log.debug("Filtering courts with criteria - name: {}, surfaceTypes: {}, minPrice: {}, maxPrice: {}", 
                name, surfaceTypes, minPrice, maxPrice);
      
        List<Court> allCourts = courtRepository.findAll();
        
        return allCourts.stream()
                .filter(court -> {
                    if (name != null && !name.isBlank()) {
                        return court.getName().toLowerCase().contains(name.toLowerCase());
                    }
                    return true;
                })
                .filter(court -> {
                    if (surfaceTypes != null && !surfaceTypes.isEmpty()) {
                        return surfaceTypes.contains(court.getSurfaceType());
                    }
                    return true;
                })
                .filter(court -> {
                    if (minPrice != null) {
                        return court.getPricePerHour() >= minPrice;
                    }
                    return true;
                })
                .filter(court -> {
                    if (maxPrice != null) {
                        return court.getPricePerHour() <= maxPrice;
                    }
                    return true;
                })
                .toList();
    }
}
