package com.group5.TennisCourtManagementSystem.DTO.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExtraServiceDTO {
    private Long id;
    private String name;
    private String description;
    private Double price;
    private Boolean active;
}
