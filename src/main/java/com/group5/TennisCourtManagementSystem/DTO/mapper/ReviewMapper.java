package com.group5.TennisCourtManagementSystem.DTO.mapper;
import com.group5.TennisCourtManagementSystem.DTO.request.ReviewRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import com.group5.TennisCourtManagementSystem.entity.Review;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

import org.mapstruct.NullValueCheckStrategy;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE, nullValueCheckStrategy = NullValueCheckStrategy.ALWAYS)
public interface ReviewMapper {

    @Mapping(target = "user", ignore = true)
    @Mapping(target = "court", ignore = true)
    @Mapping(target = "booking", ignore = true)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    Review toReview(ReviewRequest request);

    @Mapping(target = "username", source = "user.username")
    @Mapping(target = "bookingId", source = "booking.id")
    @Mapping(target = "courtId", source = "court.id")
    @Mapping(target = "courtName", source = "court.name")
    @Mapping(target = "imagePaths", ignore = true)
    ReviewResponse toReviewResponse(Review review);

    
    @Mapping(target = "id", ignore = true)       
    @Mapping(target = "user", ignore = true)      
    @Mapping(target = "court", ignore = true)     
    @Mapping(target = "booking", ignore = true)
    @Mapping(target = "createdAt", ignore = true) 
    void updateReview(@MappingTarget Review review, ReviewRequest request);
}
