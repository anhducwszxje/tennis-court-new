package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.service.CourtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/courts")
@CrossOrigin(origins = "*") // Allow all for now, restrict later
public class CourtController {

    @Autowired
    private CourtService courtService;

    @GetMapping
    public List<Court> getAllCourts(@RequestParam(required = false) String search,
                                    @RequestParam(required = false) List<String> surfaceType,
                                    @RequestParam(required = false) Double minPrice,
                                    @RequestParam(required = false) Double maxPrice) {
        return courtService.filterCourts(search, surfaceType, minPrice, maxPrice);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Court> getCourtById(@PathVariable Long id) {
        return courtService.getCourtById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Court> createCourt(@ModelAttribute Court court,
                                             @RequestParam(value = "image", required = false) MultipartFile image) {
        try {
            return ResponseEntity.ok(courtService.createCourt(court, image));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Court> updateCourt(@PathVariable Long id,
                                             @ModelAttribute Court court,
                                             @RequestParam(value = "image", required = false) MultipartFile image) {
        try {
            return ResponseEntity.ok(courtService.updateCourt(id, court, image));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourt(@PathVariable Long id) {
        courtService.deleteCourt(id);
        return ResponseEntity.noContent().build();
    }
}
