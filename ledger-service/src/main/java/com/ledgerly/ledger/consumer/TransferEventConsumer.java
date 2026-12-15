package com.ledgerly.ledger.consumer;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.kafka.annotation.KafkaListener;

import com.ledgerly.ledger.service.LedgerPostingService;
import com.ledgerly.ledger.event.TransferCompletedEvent;

@Component
@RequiredArgsConstructor
public class TransferEventConsumer {

  private final LedgerPostingService service;
  @KafkaListener(topics="transfer-completed", groupId="ledger-service")
  public void onEvent(TransferCompletedEvent e) {
    service.postTransfer(e.userId(), e.transferId(), e.fromAccountId(),
      e.toAccountId(), e.amount(), "transfer-"+e.transferId());
  }

}