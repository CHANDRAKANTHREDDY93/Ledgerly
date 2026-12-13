package com.ledgerly.transaction.dto;

import java.math.BigDecimal;
import java.time.Instant;
import com.ledgerly.transaction.model.Transfer;

public record RecordResponse(Long id, Long fromAccountId, Long toAccountId,
    BigDecimal amount, String memo, String category, String status, Instant createdAt
) {
    public static RecordResponse from(Transfer transfer) {
        return new RecordResponse(
            transfer.getId(), 
            transfer.getFromAccountId(),
            transfer.getToAccountId(),
            transfer.getAmount(),
            transfer.getMemo(),
            transfer.getCategory(),
            transfer.getStatus().name(),
            transfer.getCreatedAt()
        );
    }
}