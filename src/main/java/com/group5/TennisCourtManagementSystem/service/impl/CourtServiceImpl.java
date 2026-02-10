package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import com.group5.TennisCourtManagementSystem.service.CourtService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class CourtServiceImpl implements CourtService {
    
    CourtRepository courtRepository;
    
    static final String UPLOAD_DIR = "uploads/courts/";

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
        
        try {
            // Nếu file ảnh upload ok, lưu vào thư mục và setIamge URL cho courts
            if (imageFile != null && !imageFile.isEmpty()) {
                String imageUrl = saveImage(imageFile);
                court.setImageUrl(imageUrl);
                log.debug("Image saved for court: {}", imageUrl);
            }
            
            Court savedCourt = courtRepository.save(court);
            log.info("Court created successfully with id: {}", savedCourt.getId());
            return savedCourt;
        } catch (IOException e) {
            // Nếu ko, throw exception để GlobalExceptionHandler xử lý
            log.error("Failed to upload image for court: {}", court.getName(), e);
            throw new AppException(ErrorCode.IMAGE_UPLOAD_FAILED);
        }
    }

    @Override
    public Court updateCourt(Long id, Court courtDetails, MultipartFile imageFile) {
        log.info("Updating court with id: {}", id);
        
        // Tìm court theo ID, nếu ko tìm thấy thì throw exception COURT_NOT_FOUND
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Court not found with id: {}", id);
                    return new AppException(ErrorCode.COURT_NOT_FOUND);
                });
        
        // update tt court từ request
        court.setName(courtDetails.getName());
        court.setDescription(courtDetails.getDescription());
        court.setAddress(courtDetails.getAddress());
        court.setPricePerHour(courtDetails.getPricePerHour());
        court.setSurfaceType(courtDetails.getSurfaceType());
        court.setIsActive(courtDetails.getIsActive());

        // Nếu có upload ảnh mới, lưu ảnh và cập nhật URL
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                String imageUrl = saveImage(imageFile);
                court.setImageUrl(imageUrl);
                log.debug("Image updated for court: {}", imageUrl);
            } catch (IOException e) {
                log.error("Failed to upload image for court update: {}", id, e);
                throw new AppException(ErrorCode.IMAGE_UPLOAD_FAILED);
            }
        }

        Court updatedCourt = courtRepository.save(court);
        log.info("Court updated successfully with id: {}", updatedCourt.getId());
        return updatedCourt;
    }

    @Override
    public void deleteCourt(Long id) {
        log.info("Deleting court with id: {}", id);
        
        // Kra court có tồn tại ko?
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
                    // Filter theo tên (nếu name != null)
                    if (name != null && !name.isBlank()) {
                        return court.getName().toLowerCase().contains(name.toLowerCase());
                    }
                    return true;
                })
                .filter(court -> {
                    // Filter theo loại sân (nếu surfaceTypes != null)
                    if (surfaceTypes != null && !surfaceTypes.isEmpty()) {
                        return surfaceTypes.contains(court.getSurfaceType());
                    }
                    return true;
                })
                .filter(court -> {
                    // Filter theo giá min
                    if (minPrice != null) {
                        return court.getPricePerHour() >= minPrice;
                    }
                    return true;
                })
                .filter(court -> {
                    // Filter theo giá max
                    if (maxPrice != null) {
                        return court.getPricePerHour() <= maxPrice;
                    }
                    return true;
                })
                .toList();
    }
    
    private String saveImage(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(UPLOAD_DIR);
        
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
            log.debug("Created upload directory: {}", UPLOAD_DIR);
        }

        String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        
        Files.copy(file.getInputStream(), filePath);
        
        log.debug("Image file saved: {}", filename);
        return "/uploads/courts/" + filename;
    }
}
