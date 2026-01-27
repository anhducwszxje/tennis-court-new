package com.group5.TennisCourtManagementSystem.DTO.request;

import com.group5.TennisCourtManagementSystem.validator.DobConstraint;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserCreateRequest {
    @Size(min = 4, message = "INVALID_USERNAME")
    String username;

    @Size(min = 8, message = "INVALID_PASSWORD")
    String password;

    String firstName;
    String lastName;

    String email;
    String phone;

    @DobConstraint(min = 16, message="INVALID_DOB")
    LocalDate dob;
}
