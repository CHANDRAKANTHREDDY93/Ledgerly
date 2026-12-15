package com.ledgerly.ledger.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.math.BigDecimal;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ledgerly.ledger.model.LedgerEntry;

public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, Long> {
    List<LedgerEntry> findByUserIdAndAccountIdOrderByCreatedAtDesc(Long userId, Long accountId);

    @Query("""
        SELECT COALESCE(SUM(
            CASE WHEN e.direction = com.ledgerly.ledger.model.Direction.CREDIT THEN e.amount
                 ELSE -e.amount END
        ), 0)
        FROM LedgerEntry e
        WHERE e.userId = :userId AND e.accountId = :accountId
    """)
    BigDecimal balance(@Param("userId") Long userId, @Param("accountId") Long accountId);

    @Query("""
        SELECT e FROM LedgerEntry e
        JOIN JournalTransaction t ON e.transactionId = t.id
        WHERE e.userId = :userId AND t.transferId = :transferId
    """)
    List<LedgerEntry> findByUserIdAndTransactionTransferId(@Param("userId") Long userId,
                                                         @Param("transferId") Long transferId);
}