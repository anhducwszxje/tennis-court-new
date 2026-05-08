package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.DTO.mapper.ReviewMapper;
import com.group5.TennisCourtManagementSystem.DTO.response.DashboardResponse;
import com.group5.TennisCourtManagementSystem.entity.Booking;
import com.group5.TennisCourtManagementSystem.entity.Court;
import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.enums.BookingStatus;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import com.group5.TennisCourtManagementSystem.repository.BookingRepository;
import com.group5.TennisCourtManagementSystem.repository.ImageRepository;
import com.group5.TennisCourtManagementSystem.repository.PaymentRepository;
import com.group5.TennisCourtManagementSystem.repository.ReviewRepository;
import com.group5.TennisCourtManagementSystem.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashBoardServiceImplTest {

        @Mock
        BookingRepository bookingRepository;
        @Mock
        ReviewRepository reviewRepository;
        @Mock
        UserRepository userRepository;
        @Mock
        ImageRepository imageRepository;
        @Mock
        ReviewMapper reviewMapper;
        @Mock
        PaymentRepository paymentRepository;

        @InjectMocks
        DashBoardServiceImpl dashboardService;

        @Test
        void getDashboardStats_shouldIncludePaidBookingInRevenueAndCompletionRate() {
                Booking paidBooking = new Booking();
                paidBooking.setId(1L);
                paidBooking.setStatus(BookingStatus.CONFIRMED);
                paidBooking.setStartTime(LocalDateTime.now().minusHours(2));
                paidBooking.setTotalPrice(300_000D);
                paidBooking.setCourt(Court.builder().id(10L).name("Court A").build());

                Payment paidPayment = Payment.builder().status(PaymentStatus.PAID).build();

                when(bookingRepository.findByStatusInAndCreatedAtBetween(anyList(), any(LocalDateTime.class),
                                any(LocalDateTime.class)))
                                .thenReturn(List.of(paidBooking));
                when(bookingRepository.countByCreatedAtBetween(any(LocalDateTime.class), any(LocalDateTime.class)))
                                .thenReturn(1L);
                when(userRepository.count()).thenReturn(5L);
                when(paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(1L))
                                .thenReturn(Optional.of(paidPayment));

                DashboardResponse result = dashboardService.getDashboardStats(LocalDate.now().minusDays(1),
                                LocalDate.now());

                assertEquals(300_000D, result.getTotalRevenue());
                assertEquals(100D, result.getCompletionRate());
        }
}
