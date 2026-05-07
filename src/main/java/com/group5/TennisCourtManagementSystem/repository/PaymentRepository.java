package com.group5.TennisCourtManagementSystem.repository;

import com.group5.TennisCourtManagementSystem.entity.Payment;
import com.group5.TennisCourtManagementSystem.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByBookingId(Long bookingId);

    Optional<Payment> findByTransactionId(String transactionId);

    Optional<Payment> findTopByBookingIdOrderByCreatedAtDesc(Long bookingId);
    
    List<Payment> findByBookingIdOrderByCreatedAtDesc(Long bookingId);
    
    List<Payment> findByBookingIdAndStatusIn(Long bookingId, List<PaymentStatus> statuses);

    List<Payment> findByStatusAndCreatedAtBefore(PaymentStatus status, LocalDateTime createdAt);
}
