package com.group5.TennisCourtManagementSystem.DTO.request;

import com.group5.TennisCourtManagementSystem.validator.DobConstraint;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class RegisterRequest {
    @Size(min = 4, message = "INVALID_USERNAME")
    String username;

    @Size(min = 8, message = "INVALID_PASSWORD")
    String password;

    String firstName;
    String lastName;

    @Email(message = "INVALID_EMAIL")
    String email;

    String phone;

    @NotBlank(message = "OTP_REQUIRED")
    @Pattern(regexp = "^\\d{6}$", message = "OTP_INVALID")
    String otpCode;

    @DobConstraint(min = 16, message = "INVALID_DOB")
    LocalDate dob;
}
