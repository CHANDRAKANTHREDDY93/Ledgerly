package com.ledgerly.transaction.controller;

import com.ledgerly.transaction.dto.TransferResponse;
import com.ledgerly.transaction.model.Transfer;
import com.ledgerly.transaction.model.TransactionStatus;
import com.ledgerly.transaction.dto.TransferRequest;
import com.ledgerly.transaction.repository.TransactionRepository;
import com.ledgerly.transaction.service.TransferService;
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
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@Tag(name = "Transactions")
public class TransactionController {
    private final TransactionRepository repo;
    private final TransferService transferService;

    @PostMapping("/transfer")
    @ResponseStatus(HttpStatus.CREATED)
    public TransferResponse transfer(
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody TransferRequest req) {
    	return transferService.transfer(userId, idempotencyKey, req);
    }

    
    @GetMapping
    public List<TransferResponse> findAll(@RequestHeader("X-User-Id") Long userId) {
    	return repo.findByUserId(userId)
    			.stream()
    			.map(TransferResponse::from)
    			.toList();
    }
    
    @GetMapping("/{id}")
    public TransferResponse getById(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
    	Transfer transferResp = repo
    							.findByIdAndUserId(id, userId)
    							.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction Not Found"));
    			
    	return TransferResponse.from(transferResp);
    }
    
    @PutMapping("/{id}")
    @Transactional
    public TransferResponse update(
		 @RequestHeader("X-User-Id") Long userId,
		 @PathVariable Long id,
	     @Valid @RequestBody TransferRequest req
    ) {
    	Transfer transferResp = repo
				.findByIdAndUserId(id, userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account Not Found"));
    	
    	transferResp.setFromAccountId(req.fromAccountId());
    	transferResp.setToAccountId(req.toAccountId());
    	transferResp.setMemo(req.memo());
    	transferResp.setCategory(req.category());
    	return TransferResponse.from(transferResp);
    }

    
}
