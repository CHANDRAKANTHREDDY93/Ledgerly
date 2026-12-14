package com.ledgerly.transaction.controller;

import com.ledgerly.transaction.dto.TransferResponse;
import com.ledgerly.transaction.dto.MonthlySummary;
import com.ledgerly.transaction.dto.RecordResponse;
import com.ledgerly.transaction.model.Transfer;
import com.ledgerly.transaction.dto.TransferRequest;
import com.ledgerly.transaction.repository.TransactionRepository;
import com.ledgerly.transaction.service.TransferService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;

import org.springframework.data.domain.Page;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.domain.Sort;

import org.springframework.http.HttpStatus;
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
    
    @GetMapping("/{id}")
    public TransferResponse getById(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
    	Transfer transferResp = repo
    							.findByIdAndUserId(id, userId)
    							.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction Not Found"));
    			
    	return TransferResponse.from(transferResp);
    }

    @GetMapping("/summary")
    public MonthlySummary summary(@RequestHeader("X-User-Id") Long userId,
                                @RequestParam String month) {
        YearMonth ym = YearMonth.parse(month);            // "2026-12"
        LocalDateTime start = ym.atDay(1).atStartOfDay();
        LocalDateTime end = ym.plusMonths(1).atDay(1).atStartOfDay();
        BigDecimal total = repo.sumAmount(userId, start, end);
        long count = repo.countTransfers(userId, start, end);
        // internal transfers: in == out until external income/expense exists
        return new MonthlySummary(ym.toString(), total, total, count);
    }

    @GetMapping
    public Page<RecordResponse> list(
        @RequestHeader("X-User-Id") Long userId,
        @RequestParam(required = false) Long accountId,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String search,
        @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable

    ) {
        return repo.findRecords(userId, accountId, category, status, search, pageable).map(RecordResponse::from);
    }
    
}
