package com.ledgerly.transaction.service;

import org.springframework.stereotype.Service; 
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import com.ledgerly.transaction.dto.TransferResponse;
import com.ledgerly.transaction.model.Transfer;
import com.ledgerly.transaction.model.TransactionStatus;
import com.ledgerly.transaction.dto.TransferRequest;
import com.ledgerly.transaction.repository.TransactionRepository;
import com.ledgerly.transaction.client.AccountClient;

@Service
@RequiredArgsConstructor
public class TransferService {
	 private final TransactionRepository repo;
	 private final AccountClient accountClient;
	 
	 public TransferResponse transfer(Long userId, String key, TransferRequest request) {
		 
		 // Idempotency
		 var existing = repo.findByUserIdAndIdempotencyKey(userId, key);
		 if (existing.isPresent()) {
			 return TransferResponse.from(existing.get());
		 }
		 
		 if (request.fromAccountId().equals(request.toAccountId())) {
			 throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Same Account");
		 }
		 
		 accountClient.debit(userId, request.fromAccountId(), request.amount());
		 
		 try {
			 accountClient.credit(userId, request.toAccountId(), request.amount());
		 } catch(Exception ex) {
			 accountClient.credit(userId, request.fromAccountId(), request.amount());
			 saveRecord(userId, key, request, TransactionStatus.FAILED);
			 throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Transafer failed, reversed");
		 }
		 
		 return TransferResponse.from(saveRecord(userId, key, request, TransactionStatus.COMPLETED));
	 }
	 
	 private Transfer saveRecord(Long userId, String idempotencyKey, TransferRequest req, TransactionStatus status) {
		    Transfer transfer = Transfer.builder()
		            .userId(userId)
		            .idempotencyKey(idempotencyKey)
		            .fromAccountId(req.fromAccountId())
		            .toAccountId(req.toAccountId())
		            .amount(req.amount())
		            .memo(req.memo())
		            .category(req.category())
		            .status(status)
		            .build();
		    return repo.save(transfer);
		}

}