package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.ReviewMapper;
import com.group5.TennisCourtManagementSystem.DTO.request.ReviewRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ReviewResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.entity.Review;
import com.group5.TennisCourtManagementSystem.entity.User;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.ImageRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import com.group5.TennisCourtManagementSystem.repository.ReviewRepository;
import com.group5.TennisCourtManagementSystem.service.UploadFileService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewServiceImplTest {

    @Mock
    ReviewMapper reviewMapper;
    @Mock
    ReviewRepository reviewRepository;
    @Mock
    BookingRepository bookingRepository;
    @Mock
    ImageRepository imageRepository;
    @Mock
    UploadFileService uploadFileService;
    @Mock
    PaymentRepository paymentRepository;

    @InjectMocks
    ReviewServiceImpl reviewService;

    @Test
    void createReview_shouldAllowWhenBookingIsPaidEvenIfNotCompleted() {
        Long bookingId = 11L;

        User user = new User();
        user.setUserID(2L);
        user.setUsername("test-user");

        Court court = Court.builder().id(1L).name("Court A").build();

        Booking booking = new Booking();
        booking.setId(bookingId);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setUser(user);
        booking.setCourt(court);

        Review mappedReview = new Review();
        Review savedReview = new Review();
        savedReview.setId(1L);
        savedReview.setBooking(booking);
        savedReview.setCourt(court);
        savedReview.setUser(user);
        savedReview.setRating(5);
        savedReview.setComment("Great");

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(reviewRepository.existsByBookingId(bookingId)).thenReturn(false);
        when(paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(bookingId))
                .thenReturn(Optional.of(Payment.builder().status(PaymentStatus.PAID).build()));
        when(reviewMapper.toReview(any(ReviewRequest.class))).thenReturn(mappedReview);
        when(reviewRepository.save(any(Review.class))).thenReturn(savedReview);
        when(reviewMapper.toReviewResponse(savedReview)).thenReturn(ReviewResponse.builder().id(1L).build());

        ReviewRequest request = ReviewRequest.builder()
                .bookingId(bookingId)
                .rating(5)
                .comment("Great")
                .build();

        assertDoesNotThrow(() -> reviewService.createReview(request, List.of()));
        verify(reviewRepository).save(any(Review.class));
    }
}

