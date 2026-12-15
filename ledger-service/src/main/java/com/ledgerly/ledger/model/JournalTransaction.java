package com.ledgerly.ledger.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.UUID;
import java.time.Instant;

@Entity
@Table(name="journal_transaction")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JournalTransaction {

  @Id 
  private UUID id;
  private Long userId;
  private Long transferId;
  private String idempotencyKey;
  private String description;
  private Instant createdAt = Instant.now();
}