package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.service.UploadFileService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class UploadFileServiceImpl implements UploadFileService {

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    @Override
    public String upload(MultipartFile file) {
        return upload(file, "general");
    }

    @Override
    public String upload(MultipartFile file, String subDir) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        try {
            Path dirPath = Paths.get(uploadDir, subDir);
            Files.createDirectories(dirPath);

            String originalFileName = file.getOriginalFilename() == null
                    ? "file"
                    : Paths.get(file.getOriginalFilename()).getFileName().toString();
            String fileName = UUID.randomUUID() + "_" + originalFileName;
            Path filePath = dirPath.resolve(fileName);

            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            // Return 'images/...' instead of '/images/...' as requested
            return "images/" + subDir + "/" + fileName;
        } catch (IOException e) {
            throw new RuntimeException("Could not store file", e);
        }
    }

    @Override
    public String uploadCourtImage(MultipartFile file) {
        return upload(file, "courts");
    }

    @Override
    public String uploadAvatar(MultipartFile file) {
        return upload(file, "avt");
    }

    @Override
    public String uploadReviewImage(MultipartFile file) {
        return upload(file, "reviews");
    }
}
