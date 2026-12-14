package com.ledgerly.transaction.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record TransferCompletedEvent(Long transferId, Long userId,
    Long fromAccountId, Long toAccountId, BigDecimal amount, Instant at) {}