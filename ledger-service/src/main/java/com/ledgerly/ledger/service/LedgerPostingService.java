package com.ledgerly.ledger.service;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.util.UUID;
import java.time.Instant;

import com.ledgerly.ledger.model.LedgerEntry;
import com.ledgerly.ledger.model.JournalTransaction;
import com.ledgerly.ledger.model.Direction;
import com.ledgerly.ledger.model.Direction;
import com.ledgerly.ledger.repository.JournalTransactionRepository;
import com.ledgerly.ledger.repository.LedgerEntryRepository;
import org.springframework.dao.DataIntegrityViolationException;

@Service
@RequiredArgsConstructor
public class LedgerPostingService {
    private final JournalTransactionRepository txRepo;
    private final LedgerEntryRepository entryRepo;
    
    @Transactional
    public void postTransfer(Long userId, Long transferId, Long fromAccountId,
                            Long toAccountId, BigDecimal amount, String key) {
        if (txRepo.existsByIdempotencyKey(key)) return;
        try {
            var tx = txRepo.saveAndFlush(new JournalTransaction(UUID.randomUUID(), userId, transferId, key, "Transfer", Instant.now()));

            entryRepo.save(LedgerEntry.builder()
                .transactionId(tx.getId())
                .userId(userId)
                .accountId(fromAccountId)
                .direction(Direction.DEBIT)
                .amount(amount)
                .currency("USD")
                .createdAt(Instant.now())
                .build());

            entryRepo.save(LedgerEntry.builder()
                .transactionId(tx.getId())
                .userId(userId)
                .accountId(toAccountId)
                .direction(Direction.CREDIT)
                .amount(amount)
                .currency("USD")
                .createdAt(Instant.now())
                .build());

        } catch (DataIntegrityViolationException e) {
            // duplicate transfer/key — idempotent, already posted
        }
    }
}
