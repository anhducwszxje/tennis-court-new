package com.group5.TennisCourtManagementSystem.DTO.mapper;

import com.group5.TennisCourtManagementSystem.DTO.request.CourtRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.CourtResponse;
import com.group5.TennisCourtManagementSystem.entity.Court;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface CourtMapper {
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "imageUrl", ignore = true)
    @Mapping(target = "isActive", expression = "java(request.getIsActive() != null ? request.getIsActive() : true)")
    Court toEntity(CourtRequest request);
    
    CourtResponse toResponse(Court court);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "imageUrl", ignore = true)
    void updateEntity(@MappingTarget Court court, CourtRequest request);
}
