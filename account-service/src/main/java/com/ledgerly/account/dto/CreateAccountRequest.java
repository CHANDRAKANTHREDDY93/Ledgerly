package com.ledgerly.account.dto;


import com.ledgerly.account.model.AccountType;
import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record CreateAccountRequest(@NotBlank String name, @NotNull AccountType type,
    @NotNull @DecimalMin("0.00") BigDecimal openingBalance,
    @Pattern(regexp = "\\d{4}", message = "last 4 must be exactly 4 digits") String last4
) {}
