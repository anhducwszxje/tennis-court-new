package com.group5.TennisCourtManagementSystem.service;

import com.group5.TennisCourtManagementSystem.DTO.request.ExtraServiceDTO;
import java.util.List;

public interface ExtraServiceService {
    List<ExtraServiceDTO> getAllServices();
    List<ExtraServiceDTO> getActiveServices();
    ExtraServiceDTO getServiceById(Long id);
    ExtraServiceDTO createService(ExtraServiceDTO serviceDTO);
    ExtraServiceDTO updateService(Long id, ExtraServiceDTO serviceDTO);
    void deleteService(Long id);
}
