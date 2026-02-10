package com.group5.TennisCourtManagementSystem.DTO.mapper;

import com.group5.TennisCourtManagementSystem.DTO.request.UserCreateRequest;
import com.group5.TennisCourtManagementSystem.DTO.request.UserUpdateRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.UserResponse;
import com.group5.TennisCourtManagementSystem.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface UserMapper {
    @Mapping(target = "phoneNumber", source = "phone")
    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "userID", ignore = true)
    User toUser(UserCreateRequest userCreateRequest);

    @Mapping(target = "fullName", expression = "java(user.getFirstName() + \" \" + user.getLastName())")
    UserResponse toUserResponse(User user);

    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "email", ignore = true)
    @Mapping(target = "phoneNumber", source = "phone")
    @Mapping(target = "userID", ignore = true)
    @Mapping(target = "username", ignore = true)
    void updateUser(@MappingTarget User user, UserUpdateRequest request);

}
