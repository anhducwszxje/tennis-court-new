package com.group5.TennisCourtManagementSystem.service;

import java.util.Map;

public interface ImageService {
    void deleteImage(Long imageId);

    Map<String, Object> migrateLocalImagesToCloudinary(Integer limit);
}
