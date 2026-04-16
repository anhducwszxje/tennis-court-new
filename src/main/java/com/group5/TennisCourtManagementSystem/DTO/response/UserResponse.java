package com.group5.TennisCourtManagementSystem.DTO.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.group5.TennisCourtManagementSystem.enums.Role;
import lombok.*;
import java.util.Set;

// DTO trả về thông tin User
// KHÔNG chứa password để đảm bảo bảo mật
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserResponse {

    private Long id;

    private String username;

    private String email;

    private String firstName;

    private String lastName;

    private String phoneNumber;

    private Role role; // keep keeping for backward compatibility if needed

    private Set<RoleResponse> roles;

    private String provider;

}
