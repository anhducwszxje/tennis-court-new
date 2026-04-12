package com.group5.TennisCourtManagementSystem.DTO.mapper;

import com.group5.TennisCourtManagementSystem.DTO.request.UserCreateRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.UserUpdateRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.UserResponse;
import com.group5.TennisCourtManagementSystem.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring", 
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {RoleMapper.class}
)
public interface UserMapper {
    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "userID", ignore = true)
    User toUser(UserCreateRequest userCreateRequest);

    @Mapping(target = "id", source = "userID")
    UserResponse toUserResponse(User user);

    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "email", ignore = true)
    @Mapping(target = "userID", ignore = true)
    @Mapping(target = "username", ignore = true)
    void updateUser(@MappingTarget User user, UserUpdateRequest request);

}
