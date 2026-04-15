package com.group5.TennisCourtManagementSystem.DTO.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.HashMap;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailMessageDTO implements Serializable {
    private String to;
    private String subject;
    private String body;
    @Builder.Default
    private String templateName = null;
    @Builder.Default
    private Map<String, Object> templateData = new HashMap<>();
}
