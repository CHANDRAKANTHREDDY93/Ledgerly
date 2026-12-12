package com.ledgerly.transaction.repository;

import com.ledgerly.transaction.model.Transfer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transfer, Long> {
    List<Transfer> findByUserId(Long userId);
    Optional<Transfer> findByIdAndUserId(Long id, Long userId);
    
    Optional<Transfer> findByUserIdAndIdempotencyKey(Long userId, String idempotencyKey);
}
