package com.ledgerly.ledger.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.math.BigDecimal;
import com.ledgerly.ledger.model.Direction;

@Entity
@Table(name="ledger_entry")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LedgerEntry {

  @Id
  @GeneratedValue(strategy=GenerationType.IDENTITY)
  private Long id;

  private UUID transactionId;

  private Long userId;

  private Long accountId;

  @Enumerated(EnumType.STRING)
  private Direction direction;

  @Column(nullable = false, precision = 19, scale = 4)
  private BigDecimal amount;

  @JdbcTypeCode(SqlTypes.CHAR)
  @Column(length = 3, nullable = false)
  private String currency;

  private Instant createdAt = Instant.now();
}