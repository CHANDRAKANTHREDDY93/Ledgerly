package com.ledgerly.account.dto;

import com.ledgerly.account.model.AccountType;
import com.ledgerly.account.model.Account;
import java.math.BigDecimal;

public record AccountResponse(Long id, String name, AccountType type,
    BigDecimal balance, String currency, String last4, Long version
) {
    public static AccountResponse from(Account a) {
        return new AccountResponse(
            a.getId(), a.getName(), a.getType(),
            a.getBalance(), a.getCurrency(),
            a.getLast4(), a.getVersion()
        );
    }
}
