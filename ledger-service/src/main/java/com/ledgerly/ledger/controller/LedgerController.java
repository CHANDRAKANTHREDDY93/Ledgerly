package com.ledgerly.ledger.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.math.BigDecimal;

import com.ledgerly.ledger.model.LedgerEntry;
import com.ledgerly.ledger.repository.LedgerEntryRepository;

@RestController
@RequestMapping("/api/ledger")
@RequiredArgsConstructor
public class LedgerController {

    private final LedgerEntryRepository entryRepo;

    @GetMapping("/accounts/{accountId}/statement")
    public List<LedgerEntry> statement(@RequestHeader("X-User-Id") Long userId,
                                        @PathVariable Long accountId) {
        return entryRepo.findByUserIdAndAccountIdOrderByCreatedAtDesc(userId, accountId);
    }

    @GetMapping("/accounts/{accountId}/balance")
    public BigDecimal balance(@RequestHeader("X-User-Id") Long userId, @PathVariable Long accountId) {
        return entryRepo.balance(userId, accountId);
    }

    @GetMapping("/transfers/{transferId}")
    public List<LedgerEntry> journal(@RequestHeader("X-User-Id") Long userId, @PathVariable Long transferId) {
        return entryRepo.findByUserIdAndTransactionTransferId(userId, transferId);
    }
}
