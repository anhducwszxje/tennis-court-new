package com.group5.TennisCourtManagementSystem.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import java.util.List;
import org.hibernate.annotations.SQLRestriction;

@Entity
@Table(name = "courts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Court {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    private String address;

    private Double pricePerHour;

    private String surfaceType;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "entity_id")
    @SQLRestriction("entity_type = 'COURT'")
    private List<Image> images;

    // true = sân đang hoạt động, false = sân đang bảo trì / tạm đóng
    @Builder.Default
    private Boolean isActive = true;

    // true = sân đã bị xóa mềm (admin xóa), false = bình thường
    @Builder.Default
    private Boolean isDeleted = false;
}
