package com.group5.TennisCourtManagementSystem.service;

import org.springframework.web.multipart.MultipartFile;

public interface UploadFileService {
    String uploadCourtImage(MultipartFile file);

    String uploadReviewImage(MultipartFile file);

    String uploadBytes(byte[] bytes, String originalFileName, String subDir);

    void deleteByUrl(String fileUrl);
}
