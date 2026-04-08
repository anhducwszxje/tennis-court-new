package com.group5.TennisCourtManagementSystem.service;

import org.springframework.web.multipart.MultipartFile;

public interface UploadFileService {
    String upload(MultipartFile file);

    String upload(MultipartFile file, String subDir);

    String uploadCourtImage(MultipartFile file);

    String uploadAvatar(MultipartFile file);

    String uploadReviewImage(MultipartFile file);
}
