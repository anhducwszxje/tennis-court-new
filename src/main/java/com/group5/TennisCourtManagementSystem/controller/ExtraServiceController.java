package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.ExtraServiceDTO;
import com.group5.TennisCourtManagementSystem.service.ExtraServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/extra-services")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ExtraServiceController {

    private final ExtraServiceService service;

    @GetMapping
    public ResponseEntity<List<ExtraServiceDTO>> getAllServices() {
        return ResponseEntity.ok(service.getAllServices());
    }

    @GetMapping("/active")
    public ResponseEntity<List<ExtraServiceDTO>> getActiveServices() {
        return ResponseEntity.ok(service.getActiveServices());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<ExtraServiceDTO> createService(@RequestBody ExtraServiceDTO dto) {
        return ResponseEntity.ok(service.createService(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<ExtraServiceDTO> updateService(@PathVariable Long id, @RequestBody ExtraServiceDTO dto) {
        return ResponseEntity.ok(service.updateService(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        service.deleteService(id);
        return ResponseEntity.noContent().build();
    }
}
