package com.group5.TennisCourtManagementSystem.DTO.request;

import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class LoginRequest {
    @NotBlank(message = "LOGIN_FAILED")
    @Size(min = 4, message = "LOGIN_FAILED")
    String username;

    @NotBlank(message = "LOGIN_FAILED")
    @Size(min = 8, message = "LOGIN_FAILED")
    String password;
}
