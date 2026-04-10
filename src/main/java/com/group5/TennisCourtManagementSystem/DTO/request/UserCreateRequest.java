package com.group5.TennisCourtManagementSystem.DTO.request;

import java.util.List;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

// DTO cho việc tạo User mới (Đăng ký)
// Chỉ chứa các trường cần thiết, KHÔNG chứa role, id, password hash
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCreateRequest {

    @NotBlank(message = "USERNAME_INVALID")
    @Size(min = 3, max = 50, message = "USERNAME_INVALID")
    private String username;

    @NotBlank(message = "PASSWORD_INVALID")
    @Size(min = 6, message = "PASSWORD_INVALID")
    private String password;

    @NotBlank(message = "EMAIL_INVALID")
    @Email(message = "EMAIL_INVALID")
    private String email;

    @Size(max = 50, message = "FIELD_TOO_LONG")
    private String firstName;

    @Size(max = 50, message = "FIELD_TOO_LONG")
    private String lastName;

    @Pattern(regexp = "^0[0-9]{9,10}$", message = "PHONE_INVALID")
    private String phoneNumber;

    private List<String> roles;
}
