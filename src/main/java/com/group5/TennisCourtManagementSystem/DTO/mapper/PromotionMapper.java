package com.group5.TennisCourtManagementSystem.DTO.mapper;

import com.group5.TennisCourtManagementSystem.DTO.request.PromotionRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.PromotionResponse;
import com.group5.TennisCourtManagementSystem.entity.Promotion;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface PromotionMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "promotionUsages", ignore = true)  
    @Mapping(target = "status", ignore = true)    
    Promotion toPromotion(PromotionRequest request);

    PromotionResponse toResponse(Promotion promotion);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "promotionUsages", ignore = true)
    void updatePromotion(PromotionRequest request, @MappingTarget Promotion promotion);
}
