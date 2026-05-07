package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.request.ExtraServiceDTO;
import com.group5.TennisCourtManagementSystem.entity.ExtraService;
import com.group5.TennisCourtManagementSystem.repository.BookingServiceUsageRepository;
import com.group5.TennisCourtManagementSystem.repository.ExtraServiceRepository;
import com.group5.TennisCourtManagementSystem.service.ExtraServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExtraServiceImpl implements ExtraServiceService {

    private final ExtraServiceRepository repository;
    private final BookingServiceUsageRepository bookingServiceUsageRepository;

    @Override
    public List<ExtraServiceDTO> getAllServices() {
        return repository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    public List<ExtraServiceDTO> getActiveServices() {
        return repository.findByActiveTrue().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    public ExtraServiceDTO getServiceById(Long id) {
        ExtraService service = repository.findById(id).orElseThrow(() -> new RuntimeException("Service not found"));
        return mapToDTO(service);
    }

    @Override
    public ExtraServiceDTO createService(ExtraServiceDTO dto) {
        ExtraService service = ExtraService.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();
        return mapToDTO(repository.save(service));
    }

    @Override
    public ExtraServiceDTO updateService(Long id, ExtraServiceDTO dto) {
        ExtraService service = repository.findById(id).orElseThrow(() -> new RuntimeException("Service not found"));
        service.setName(dto.getName());
        service.setDescription(dto.getDescription());
        if(dto.getPrice() != null) service.setPrice(dto.getPrice());
        if(dto.getActive() != null) service.setActive(dto.getActive());
        return mapToDTO(repository.save(service));
    }

    @Override
    @Transactional
    public void deleteService(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Service not found");
        }

        // Keep historical booking data by detaching service reference instead of deleting rows.
        bookingServiceUsageRepository.detachExtraService(id);

        // Remove legacy many-to-many links to avoid FK conflicts on delete.
        repository.deleteBookingServiceLinks(id);

        repository.deleteById(id);
    }

    private ExtraServiceDTO mapToDTO(ExtraService service) {
        return ExtraServiceDTO.builder()
                .id(service.getId())
                .name(service.getName())
                .description(service.getDescription())
                .price(service.getPrice())
                .active(service.getActive())
                .build();
    }
}
