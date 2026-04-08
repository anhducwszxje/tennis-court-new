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
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
@Transactional
public class CourtServiceImpl implements CourtService {
    
    CourtRepository courtRepository;
    UploadFileService uploadFileService;

    @Override
    public List<Court> getAllCourts() {
        log.debug("Fetching all active courts");
        return courtRepository.findByIsActiveTrueAndIsDeletedFalse();
    }

    @Override
    public Optional<Court> getCourtById(Long id) {
        log.debug("Fetching court with id: {}", id);
        return courtRepository.findById(id);
    }

    @Override
    public Court createCourt(Court court, List<MultipartFile> imageFiles) {
        log.info("Creating new court: {}", court.getName());
        Court savedCourt = courtRepository.save(court);
        
        // Up nhiều ảnh và set entityId sau khi có id của sân
        List<Image> images = uploadImages(imageFiles, savedCourt.getId());
        if (!images.isEmpty()) {
            savedCourt.setImages(images);
            savedCourt = courtRepository.save(savedCourt);
        }
        
        log.info("Court created successfully with id: {}", savedCourt.getId());
        return savedCourt;
    }

    @Override
    public Court updateCourt(Long id, Court courtDetails, List<MultipartFile> imageFiles) {
        log.info("Updating court with id: {}", id);
        
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Court not found with id: {}", id);
                    return new AppException(ErrorCode.COURT_NOT_FOUND);
                });
        if (courtDetails.getName() != null) court.setName(courtDetails.getName());
        if (courtDetails.getDescription() != null) court.setDescription(courtDetails.getDescription());
        if (courtDetails.getAddress() != null) court.setAddress(courtDetails.getAddress());
        if (courtDetails.getPricePerHour() != null) court.setPricePerHour(courtDetails.getPricePerHour());
        if (courtDetails.getSurfaceType() != null) court.setSurfaceType(courtDetails.getSurfaceType());

        // Up ảnh mới, thêm vào danh sách hiện tại
        List<Image> newImages = uploadImages(imageFiles, id);
        if (!newImages.isEmpty()) {
            if (court.getImages() == null) {
                court.setImages(new ArrayList<>());
            }
            court.getImages().addAll(newImages);
            log.debug("{} image(s) added for court id: {}", newImages.size(), id);
        }

        Court updatedCourt = courtRepository.save(court);
        log.info("Court updated successfully with id: {}", updatedCourt.getId());
        return updatedCourt;
    }

    @Override
    public void deleteCourt(Long id) {
        log.info("Soft-deleting court with id: {}", id);
        
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Attempted to delete non-existent court with id: {}", id);
                    return new AppException(ErrorCode.COURT_NOT_FOUND);
                });
        
        court.setIsDeleted(true);
        court.setIsActive(false);
        courtRepository.save(court);
        log.info("Court soft-deleted with id: {}", id);
    }

    // Toggle bật bảo trì hay ko
    @Override
    public Court toggleActive(Long id) {
        log.info("Toggling active status for court with id: {}", id);
        
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Court not found with id: {}", id);
                    return new AppException(ErrorCode.COURT_NOT_FOUND);
                });
        
        court.setIsActive(!court.getIsActive());
        Court updatedCourt = courtRepository.save(court);
        log.info("Court id: {} isActive toggled to: {}", id, updatedCourt.getIsActive());
        return updatedCourt;
    }

    @Override
    public List<Court> searchCourts(String keyword) {
        log.debug("Searching courts with keyword: {}", keyword);
        return courtRepository.findByNameContainingIgnoreCaseAndIsActiveTrueAndIsDeletedFalse(keyword);
    }

    @Override
    public List<Court> filterBySurface(String surfaceType) {
        log.debug("Filtering courts by surface type: {}", surfaceType);
        return courtRepository.findBySurfaceTypeAndIsActiveTrueAndIsDeletedFalse(surfaceType);
    }
    
    @Override
    public List<Court> filterCourts(String name, List<String> surfaceTypes, Double minPrice, Double maxPrice) {
        log.debug("Filtering courts - name: {}, surfaceTypes: {}, minPrice: {}, maxPrice: {}", 
                name, surfaceTypes, minPrice, maxPrice);
      
        List<Court> activeCourts = courtRepository.findByIsActiveTrueAndIsDeletedFalse();
        
        return activeCourts.stream()
                .filter(court -> {
                    if (name != null && !name.isBlank()) {
                        String keyword = name.toLowerCase();
                        return court.getName().toLowerCase().contains(keyword)
                                || (court.getAddress() != null && court.getAddress().toLowerCase().contains(keyword));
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

    @Override
    public List<Court> getAllCourtsAdmin() {
        log.debug("Admin fetching all non-deleted courts");
        return courtRepository.findByIsDeletedFalse();
    }

    @Override
    public Map<String, Long> getCourtStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", courtRepository.countByIsDeletedFalse());
        stats.put("active", courtRepository.countByIsActiveTrueAndIsDeletedFalse());
        stats.put("maintenance", courtRepository.countByIsActiveFalseAndIsDeletedFalse());
        return stats;
    }

    // up nhiều ảnh
    private List<Image> uploadImages(List<MultipartFile> imageFiles, Long entityId) {
        List<Image> images = new ArrayList<>();
        if (imageFiles == null || imageFiles.isEmpty()) {
            return images;
        }
        for (MultipartFile file : imageFiles) {
            if (file != null && !file.isEmpty()) {
                String imageUrl = uploadFileService.uploadCourtImage(file);
                if (imageUrl != null) {
                    images.add(Image.builder()
                            .url(imageUrl)
                            .entityType("COURT")
                            .entityId(entityId)
                            .mediaType("IMAGE")
                            .build());
                    log.debug("Image uploaded: {} for entity id: {}", imageUrl, entityId);
                }
            }
        }
        return images;
    }
}
