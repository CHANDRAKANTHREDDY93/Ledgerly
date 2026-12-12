package com.ledgerly.transaction.dto;

import com.ledgerly.transaction.model.Transfer;
import java.math.BigDecimal;
import java.time.Instant;

public record TransferResponse(Long id, 
		Long fromAccountId,
		Long toAccountId,
		BigDecimal amount,
		String memo,
		String category,
		String status,
		Instant createdAt
) {
    public static TransferResponse from(Transfer transfer) {
        return new TransferResponse(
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
