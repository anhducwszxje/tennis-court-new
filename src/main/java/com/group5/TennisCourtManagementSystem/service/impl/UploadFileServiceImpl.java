package com.group5.TennisCourtManagementSystem.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.group5.TennisCourtManagementSystem.service.UploadFileService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j
public class UploadFileServiceImpl implements UploadFileService {

    @Value("${cloudinary.cloud-name:}")
    private String cloudName;

    @Value("${cloudinary.api-key:}")
    private String apiKey;

    @Value("${cloudinary.api-secret:}")
    private String apiSecret;

    @Value("${cloudinary.folder-prefix:tennis-court-management}")
    private String folderPrefix;

    @Value("${file.upload-dir:frontend/public/images/}")
    private String uploadDir;

    private String upload(MultipartFile file, String subDir) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        try {
            String originalFileName = file.getOriginalFilename() == null ? "image" : file.getOriginalFilename();
            return uploadBytes(file.getBytes(), originalFileName, subDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not store file", e);
        }
    }

    @Override
    public String uploadBytes(byte[] bytes, String originalFileName, String subDir) {
        if (bytes == null || bytes.length == 0) {
            return null;
        }

        try {
            String ext = getExtension(originalFileName);
            String publicId = UUID.randomUUID().toString().replace("-", "") + (ext.isEmpty() ? "" : ("-" + ext));

            Map<?, ?> uploadResult = getCloudinary().uploader().upload(
                    bytes,
                    ObjectUtils.asMap(
                            "folder", buildFolder(subDir),
                            "public_id", publicId,
                            "resource_type", "image",
                            "overwrite", false,
                            "unique_filename", false,
                            "use_filename", false));

            return String.valueOf(uploadResult.get("secure_url"));
        } catch (Exception e) {
            throw new RuntimeException("Could not upload bytes to Cloudinary", e);
        }
    }

    @Override
    public String uploadCourtImage(MultipartFile file) {
        return upload(file, "courts");
    }

    @Override
    public String uploadReviewImage(MultipartFile file) {
        return upload(file, "reviews");
    }

    @Override
    public void deleteByUrl(String fileUrl) {
        if (fileUrl == null || fileUrl.isBlank()) {
            return;
        }

        if (!fileUrl.startsWith("http")) {
            deleteLocalFile(fileUrl);
            return;
        }

        try {
            String publicId = extractPublicIdFromUrl(fileUrl);
            if (publicId == null || publicId.isBlank()) {
                return;
            }

            getCloudinary().uploader().destroy(
                    publicId,
                    ObjectUtils.asMap("resource_type", "image", "invalidate", true));
        } catch (Exception e) {
            log.warn("Failed to delete remote image from Cloudinary: {}", fileUrl, e);
        }
    }

    private String uploadToLocal(MultipartFile file, String subDir) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        try {
            String ext = getExtension(file.getOriginalFilename());
            String fileName = UUID.randomUUID().toString().replace("-", "")
                    + (ext.isEmpty() ? "" : ("." + ext));

            Path rootPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path targetDir = rootPath.resolve(subDir).normalize();
            if (!targetDir.startsWith(rootPath)) {
                throw new RuntimeException("Invalid upload path");
            }

            Files.createDirectories(targetDir);
            Path targetFile = targetDir.resolve(fileName).normalize();
            if (!targetFile.startsWith(rootPath)) {
                throw new RuntimeException("Invalid upload file path");
            }

            file.transferTo(targetFile);
            return ("/images/" + subDir + "/" + fileName).replace("\\", "/");
        } catch (IOException e) {
            throw new RuntimeException("Could not store review image locally", e);
        }
    }

    private void deleteLocalFile(String fileUrl) {
        try {
            String normalized = fileUrl.trim();
            if (normalized.startsWith("/")) {
                normalized = normalized.substring(1);
            }
            if (normalized.startsWith("images/")) {
                normalized = normalized.substring("images/".length());
            }
            if (normalized.startsWith("uploads/")) {
                normalized = normalized.substring("uploads/".length());
            }

            Path rootPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path targetPath = rootPath.resolve(normalized).normalize();
            if (!targetPath.startsWith(rootPath)) {
                return;
            }
            Files.deleteIfExists(targetPath);
        } catch (Exception e) {
            log.warn("Failed to delete local image: {}", fileUrl, e);
        }
    }

    private Cloudinary getCloudinary() {
        if (cloudName == null || cloudName.isBlank() || apiKey == null || apiKey.isBlank() || apiSecret == null
                || apiSecret.isBlank()) {
            throw new RuntimeException(
                    "Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.");
        }

        Cloudinary cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true));
        cloudinary.config.secure = true;
        return cloudinary;
    }

    private String buildFolder(String subDir) {
        String normalizedPrefix = folderPrefix == null || folderPrefix.isBlank() ? "tennis-court-management"
                : folderPrefix;
        String normalizedSubDir = subDir == null || subDir.isBlank() ? "general" : subDir;
        return normalizedPrefix + "/" + normalizedSubDir;
    }

    private String getExtension(String fileName) {
        if (fileName == null) {
            return "";
        }

        int dotIndex = fileName.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == fileName.length() - 1) {
            return "";
        }
        return fileName.substring(dotIndex + 1).toLowerCase();
    }

    private String extractPublicIdFromUrl(String fileUrl) {
        try {
            String path = URI.create(fileUrl).getPath();
            int uploadIndex = path.indexOf("/upload/");
            if (uploadIndex < 0) {
                return null;
            }

            String publicPath = path.substring(uploadIndex + "/upload/".length());
            if (publicPath.startsWith("v") && publicPath.contains("/")) {
                String firstSegment = publicPath.substring(0, publicPath.indexOf('/'));
                if (firstSegment.matches("v\\d+")) {
                    publicPath = publicPath.substring(publicPath.indexOf('/') + 1);
                }
            }

            int dotIndex = publicPath.lastIndexOf('.');
            if (dotIndex > 0) {
                publicPath = publicPath.substring(0, dotIndex);
            }

            return publicPath;
        } catch (Exception e) {
            return null;
        }
    }
}
