package com.ledgerly.transaction.repository;

import com.ledgerly.transaction.model.Transfer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transfer, Long> {
    List<Transfer> findByUserId(Long userId);

    Optional<Transfer> findByIdAndUserId(Long id, Long userId);
    
    Optional<Transfer> findByUserIdAndIdempotencyKey(Long userId, String idempotencyKey);

    @Query("""
        SELECT t FROM Transfer t
        WHERE t.userId = :userId
        AND (:accountId IS NULL OR t.fromAccountId = :accountId OR t.toAccountId = :accountId)
        AND (:category IS NULL OR t.category = :category)
        AND (:status IS NULL OR t.status = :status)
        AND (:search IS NULL OR LOWER(t.memo) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
        ORDER BY t.createdAt DESC
        """)
        Page<Transfer> findRecords(
            @Param("userId") Long userId,
            @Param("accountId") Long accountId,
            @Param("category") String category,
            @Param("status") String status,
            @Param("search") String search,
            Pageable pageable
        );
    
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0) FROM Transfer t
        WHERE t.userId = :userId AND t.status = 'COMPLETED'
        AND t.createdAt >= :start AND t.createdAt < :end
        """)
        BigDecimal sumAmount(@Param("userId") Long userId,
                        @Param("start") Instant start,
                        @Param("end") Instant end);

    @Query("""
        SELECT COUNT(t) FROM Transfer t
        WHERE t.userId = :userId AND t.status = 'COMPLETED'
        AND t.createdAt >= :start AND t.createdAt < :end
        """)
        long countTransfers(@Param("userId") Long userId,
                        @Param("start") Instant start,
                        @Param("end") Instant end);
}
