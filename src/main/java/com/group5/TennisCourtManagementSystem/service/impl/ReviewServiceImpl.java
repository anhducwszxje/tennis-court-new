package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.ReviewMapper;
import com.group5.TennisCourtManagementSystem.DTO.request.ReviewRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Image;
import com.group5.TennisCourtManagementSystem.entity.Review;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.ImageRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import com.group5.TennisCourtManagementSystem.repository.ReviewRepository;
import com.group5.TennisCourtManagementSystem.service.ReviewService;
import com.group5.TennisCourtManagementSystem.service.UploadFileService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class ReviewServiceImpl implements ReviewService {

    ReviewMapper reviewMapper;
    ReviewRepository reviewRepository;
    BookingRepository bookingRepository;
    ImageRepository imageRepository;
    UploadFileService uploadFileService;
    PaymentRepository paymentRepository;

    @Override
    @Transactional
    public ReviewResponse createReview(ReviewRequest request, List<MultipartFile> images) {
        log.info("ReviewServiceImpl: create a new review");
        if (request.getBookingId() == null) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        boolean isCompleted = booking.getStatus() == BookingStatus.COMPLETED;
        boolean isPaid = paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(booking.getId())
                .map(payment -> payment.getStatus() == PaymentStatus.PAID)
                .orElse(false);
        if (!isCompleted && !isPaid) {
            throw new AppException(ErrorCode.REVIEW_NOT_ALLOWED);
        }

        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new AppException(ErrorCode.REVIEW_ALREADY_EXISTS);
        }

        Review review = reviewMapper.toReview(request);
        review.setUser(booking.getUser());
        review.setCourt(booking.getCourt());
        review.setBooking(booking);
        review = reviewRepository.save(review);

        List<String> imagePaths = new ArrayList<>();
        if (images != null && !images.isEmpty()) {
            for (MultipartFile file : images) {
                if (file == null || file.isEmpty()) {
                    continue;
                }

                String urlPath = uploadFileService.uploadReviewImage(file);
                if (urlPath != null) {
                    imageRepository.save(Image.builder()
                            .url(urlPath)
                            .mediaType("IMAGE")
                            .entityType("REVIEW")
                            .entityId(review.getId())
                            .build());

                    imagePaths.add(urlPath);
                }
            }
        }

        ReviewResponse response = reviewMapper.toReviewResponse(review);
        response.setImagePaths(imagePaths);
        return response;
    }

    @Override
    public ReviewResponse getReviewById(Long id) {
        log.info("ReviewServiceImpl: get review with id={}", id);
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));
        ReviewResponse response = reviewMapper.toReviewResponse(review);
        response.setImagePaths(loadImagePaths(review.getId()));
        return response;
    }

    @Override
    public List<ReviewResponse> getAllReviews() {
        log.info("ReviewServiceImpl: get all reviews");
        return reviewRepository.findAll().stream().map(review -> {
            ReviewResponse response = reviewMapper.toReviewResponse(review);
            response.setImagePaths(loadImagePaths(review.getId()));
            return response;
        }).toList();
    }

    @Override
    @Transactional
    public ReviewResponse updateReview(Long id, ReviewRequest request) {
        log.info("ReviewServiceImpl: update review id={}", id);
        Review existingReview = reviewRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));
        existingReview.setComment(request.getComment());
        existingReview.setRating(request.getRating());
        existingReview = reviewRepository.save(existingReview);
        ReviewResponse response = reviewMapper.toReviewResponse(existingReview);
        response.setImagePaths(loadImagePaths(existingReview.getId()));
        return response;
    }

    @Override
    @Transactional
    public void deleteReview(Long id) {
        log.info("ReviewServiceImpl: delete review id={}", id);
        if (!reviewRepository.existsById(id)) {
            log.warn("Attempted to delete non-existent review with id: {}", id);
            throw new AppException(ErrorCode.REVIEW_NOT_FOUND);
        }
        imageRepository.deleteAllByEntityTypeAndEntityId("REVIEW", id);
        reviewRepository.deleteById(id);
    }

    @Override
    public List<ReviewResponse> getReviewsByCourtId(Long courtId) {
        log.info("ReviewServiceImpl: get reviews for courtId={}", courtId);
        return reviewRepository.findByCourtId(courtId).stream().map(review -> {
            ReviewResponse response = reviewMapper.toReviewResponse(review);
            response.setImagePaths(loadImagePaths(review.getId()));
            return response;
        }).toList();
    }

    private List<String> loadImagePaths(Long reviewId) {
        return imageRepository.findByEntityTypeAndEntityId("REVIEW", reviewId)
                .stream()
                .map(Image::getUrl)
                .toList();
    }

    @Override
    public Double getAverageRatingByCourtId(Long courtId) {
        return reviewRepository.findAverageRatingByCourtId(courtId);
    }

    @Override
    public Long countReviewsByCourtId(Long courtId) {
        return reviewRepository.countReviewsByCourtId(courtId);
    }
}

