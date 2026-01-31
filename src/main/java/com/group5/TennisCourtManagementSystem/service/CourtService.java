package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.repository.CourtRepository;
import org.springframework.beans.factory.annotation.Autowired;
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
public class CourtService {

    @Autowired
    private CourtRepository courtRepository;

    private final String UPLOAD_DIR = "uploads/courts/";

    public List<Court> getAllCourts() {
        return courtRepository.findAll();
    }

    public Optional<Court> getCourtById(Long id) {
        return courtRepository.findById(id);
    }

    public Court createCourt(Court court, MultipartFile imageFile) throws IOException {
        if (imageFile != null && !imageFile.isEmpty()) {
            String imageUrl = saveImage(imageFile);
            court.setImageUrl(imageUrl);
        }
        return courtRepository.save(court);
    }

    public Court updateCourt(Long id, Court courtDetails, MultipartFile imageFile) throws IOException {
        Court court = courtRepository.findById(id).orElseThrow(() -> new RuntimeException("Court not found"));
        
        court.setName(courtDetails.getName());
        court.setDescription(courtDetails.getDescription());
        court.setAddress(courtDetails.getAddress());
        court.setPricePerHour(courtDetails.getPricePerHour());
        court.setSurfaceType(courtDetails.getSurfaceType());
        court.setIsActive(courtDetails.getIsActive());

        if (imageFile != null && !imageFile.isEmpty()) {
            String imageUrl = saveImage(imageFile);
            court.setImageUrl(imageUrl);
        }

        return courtRepository.save(court);
    }

    public void deleteCourt(Long id) {
        courtRepository.deleteById(id);
    }

    public List<Court> searchCourts(String keyword) {
        return courtRepository.findByNameContainingIgnoreCase(keyword);
    }

    public List<Court> filterBySurface(String surfaceType) {
        return courtRepository.findBySurfaceType(surfaceType);
    }
    
    public List<Court> filterCourts(String name, List<String> surfaceTypes, Double minPrice, Double maxPrice) {
        return courtRepository.findCourtsByCriteria(name, surfaceTypes, minPrice, maxPrice);
    }

    private String saveImage(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);

        return "/uploads/courts/" + filename;
    }
}
