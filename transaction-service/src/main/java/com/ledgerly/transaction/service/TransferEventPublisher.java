package com.ledgerly.transaction.service;

import lombok.RequiredArgsConstructor;
import java.time.Instant;
import org.springframework.stereotype.Service;
import com.ledgerly.transaction.model.Transfer;
import com.ledgerly.transaction.dto.TransferCompletedEvent;
import org.springframework.kafka.core.KafkaTemplate;

@Service @RequiredArgsConstructor
public class TransferEventPublisher {
    private final KafkaTemplate<String, TransferCompletedEvent> kafka;
    public void publish(Transfer transfer) {
        kafka.send("transfer-completed", String.valueOf(transfer.getUserId()),
            new TransferCompletedEvent(transfer.getId(), transfer.getUserId(),
                transfer.getFromAccountId(), transfer.getToAccountId(), transfer.getAmount(), Instant.now()));
    }
}