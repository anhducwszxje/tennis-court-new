package com.group5.TennisCourtManagementSystem.DTO.request;

import com.group5.TennisCourtManagementSystem.validator.DobConstraint;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserUpdateRequest {
    String currentPassword;
    String password;
    String firstName;
    String lastName;
    String phoneNumber;

    @DobConstraint(min = 16, message = "INVALID_DOB")
    LocalDate dob;

    List<String> roles;
}
