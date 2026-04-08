package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.repository.ImageRepository;
import com.group5.TennisCourtManagementSystem.service.ImageService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class ImageServiceImpl implements ImageService {

    ImageRepository imageRepository;

    @Override
    public void deleteImage(Long imageId) {
        log.info("Deleting image with id: {}", imageId);
        imageRepository.deleteById(imageId);
    }
}
