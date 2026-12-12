package com.ledgerly.account.controller;

import com.ledgerly.account.dto.AccountResponse;
import com.ledgerly.account.model.Account;
import com.ledgerly.account.dto.CreateAccountRequest;
import com.ledgerly.account.repository.AccountRepository; // adjust package name if different
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
@Tag(name = "Accounts")
public class AccountController {
    private final AccountRepository repo;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse create(
        @RequestHeader("X-User-Id") Long userId, 
        @Valid @RequestBody CreateAccountRequest req) {
            // TODO userId comes from JWT, not header

            Account saved = repo.save(Account.builder()
                .userId(userId)
                .name(req.name())
                .type(req.type())
                .balance(req.openingBalance())
                .currency("USD")
                .last4(req.last4()).build());
            return AccountResponse.from(saved);
            
    }
}
