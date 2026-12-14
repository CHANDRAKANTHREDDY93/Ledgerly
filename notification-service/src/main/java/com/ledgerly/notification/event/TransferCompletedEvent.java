package com.ledgerly.notification.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransferCompletedEvent(
        Long transferId,
        Long userId,
        Long fromAccountId,
        Long toAccountId,
        BigDecimal amount,
        String memo,
        LocalDateTime completedAt
) {}