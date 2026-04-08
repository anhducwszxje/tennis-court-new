package com.group5.TennisCourtManagementSystem.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Entity
@Table(name = "images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Image {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String url;

    @Column(name = "media_type", length = 50)
    private String mediaType; // e.g. "IMAGE", "VIDEO"

    @Column(name = "entity_type", length = 50)
    private String entityType; // e.g. "COURT", "REVIEW", "USER"

    @Column(name = "entity_id")
    private Long entityId;
}
