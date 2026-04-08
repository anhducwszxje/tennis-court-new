package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.entity.Image;
import com.group5.TennisCourtManagementSystem.repository.ImageRepository;
import com.group5.TennisCourtManagementSystem.service.ImageService;
import com.group5.TennisCourtManagementSystem.service.UploadFileService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class ImageServiceImpl implements ImageService {

    ImageRepository imageRepository;
    UploadFileService uploadFileService;

    @NonFinal
    @Value("${file.upload-dir:frontend/public/images/}")
    String uploadDir;

    @Override
    public void deleteImage(Long imageId) {
        log.info("Deleting image with id: {}", imageId);
        Image image = imageRepository.findById(imageId).orElse(null);
        if (image != null) {
            uploadFileService.deleteByUrl(image.getUrl());
        }
        imageRepository.deleteById(imageId);
    }

    @Override
    public Map<String, Object> migrateLocalImagesToCloudinary(Integer limit) {
        List<Image> images = imageRepository.findAll();
        int max = (limit == null || limit <= 0) ? images.size() : Math.min(limit, images.size());

        int scanned = 0;
        int migrated = 0;
        int skipped = 0;
        int failed = 0;
        List<String> failures = new ArrayList<>();

        Path rootUploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();

        for (Image image : images) {
            if (scanned >= max) {
                break;
            }
            scanned++;

            String url = image.getUrl();
            if (url == null || url.isBlank()) {
                skipped++;
                continue;
            }

            if (url.startsWith("http://") || url.startsWith("https://")) {
                skipped++;
                continue;
            }

            try {
                String relativePath = normalizeRelativeImagePath(url);
                Path localPath = rootUploadPath.resolve(relativePath).normalize();

                if (!localPath.startsWith(rootUploadPath) || !Files.exists(localPath)
                        || !Files.isRegularFile(localPath)) {
                    failed++;
                    failures.add("ImageId=" + image.getId() + " local file not found: " + localPath);
                    continue;
                }

                byte[] fileBytes = Files.readAllBytes(localPath);
                String subDir = inferSubDir(relativePath, image.getEntityType());
                String cloudUrl = uploadFileService.uploadBytes(fileBytes, localPath.getFileName().toString(), subDir);

                if (cloudUrl == null || cloudUrl.isBlank()) {
                    failed++;
                    failures.add("ImageId=" + image.getId() + " upload returned empty URL");
                    continue;
                }

                image.setUrl(cloudUrl);
                imageRepository.save(image);
                migrated++;
            } catch (Exception e) {
                failed++;
                failures.add("ImageId=" + image.getId() + " error: " + e.getMessage());
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("scanned", scanned);
        result.put("migrated", migrated);
        result.put("skipped", skipped);
        result.put("failed", failed);
        result.put("failures", failures);
        log.info("Image migration completed - scanned={}, migrated={}, skipped={}, failed={}", scanned, migrated,
                skipped, failed);
        return result;
    }

    private String normalizeRelativeImagePath(String url) {
        String normalized = url.trim();
        if (normalized.startsWith("/")) {
            normalized = normalized.substring(1);
        }
        if (normalized.startsWith("images/")) {
            normalized = normalized.substring("images/".length());
        }
        if (normalized.startsWith("uploads/")) {
            normalized = normalized.substring("uploads/".length());
        }
        return normalized;
    }

    private String inferSubDir(String relativePath, String entityType) {
        if (relativePath != null && relativePath.contains("/")) {
            return relativePath.substring(0, relativePath.indexOf('/'));
        }

        if (entityType == null) {
            return "general";
        }

        return switch (entityType.toUpperCase()) {
            case "COURT" -> "courts";
            case "REVIEW" -> "reviews";
            case "USER" -> "avt";
            default -> "general";
        };
    }
}
