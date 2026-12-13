package com.ledgerly.account.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record AmountRequest(@NotNull @DecimalMin(value = "0.00", message = "Amount must be positive") BigDecimal amount) {}