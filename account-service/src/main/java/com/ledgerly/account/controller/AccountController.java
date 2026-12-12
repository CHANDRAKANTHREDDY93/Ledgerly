package com.ledgerly.account.controller;

import com.ledgerly.account.dto.AccountResponse;
import com.ledgerly.account.model.Account;
import com.ledgerly.account.dto.CreateAccountRequest;
import com.ledgerly.account.dto.AmountRequest;
import com.ledgerly.account.repository.AccountRepository; // adjust package name if different
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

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
            Account saved = Objects.requireNonNull(
                Account.builder()
                .userId(userId)
                .name(req.name())
                .type(req.type())
                .balance(req.openingBalance())
                .currency("USD")
                .last4(req.last4())
                .build()
            );
            Account accountSaved = repo.save(saved);
 
            return AccountResponse.from(accountSaved);
    }
    
    @GetMapping
    public List<AccountResponse> findAll(@RequestHeader("X-User-Id") Long userId) {
    	return repo.findByUserId(userId)
    			.stream()
    			.map(AccountResponse::from)
    			.toList();
    }
    
    @GetMapping("/{id}")
    public AccountResponse getById(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
    	Account accountResp = repo
    							.findByIdAndUserId(id, userId)
    							.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account Not Found"));
    			
    	return AccountResponse.from(accountResp);
    }
    
    @PutMapping("/{id}")
    @Transactional
    public AccountResponse update(
		 @RequestHeader("X-User-Id") Long userId,
		 @PathVariable Long id,
	     @Valid @RequestBody CreateAccountRequest req
    ) {
    	Account accountResp = repo
				.findByIdAndUserId(id, userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account Not Found"));
    	
    	accountResp.setName(req.name());
    	accountResp.setLast4(req.last4());
    	accountResp.setType(req.type());
    	return AccountResponse.from(accountResp);
    }
    
    
    @PostMapping("/{id}/debit")
    @Transactional
    public AccountResponse debit(
    		@RequestHeader("X-User-Id") Long userId,
    		@PathVariable Long id,
    		@Valid @RequestBody AmountRequest request) {
    	Account account = repo
    			.findByIdAndUserId(id, userId)
    			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account Not Found"));
    	if(account.getBalance().compareTo(request.amount()) < 0) {
    		throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Insufficient Balance");
    	}
    	account.setBalance(account.getBalance().subtract(request.amount()));
    	return AccountResponse.from(account);
    }
    
    @PostMapping("/{id}/credit")
    @Transactional
    public AccountResponse credit(
    		@RequestHeader("X-User-Id") Long userId,
    		@PathVariable Long id,
    		@Valid @RequestBody AmountRequest request) {
    	Account account = repo
    			.findByIdAndUserId(id, userId)
    			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account Not Found"));
    	account.setBalance(account.getBalance().add(request.amount()));
    	return AccountResponse.from(account);
    }
    
}
