package com.ledgerly.ledger.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.List;

import com.ledgerly.ledger.model.LedgerEntry;
import com.ledgerly.ledger.model.JournalTransaction;

public interface JournalTransactionRepository extends JpaRepository<JournalTransaction, UUID> {

  boolean existsByIdempotencyKey(String key);
}
