package com.ledgerly.job.apply.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.Valid;
import java.util.List;

import com.ledgerly.job.apply.dto.JobApplicationResponse;
import com.ledgerly.job.apply.dto.StatusRequest;
import com.ledgerly.job.apply.dto.JobApplicationRequest;
import com.ledgerly.job.apply.service.JobApplicationService;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JobApplicationService service;

    @GetMapping("/applications")
    public List<JobApplicationResponse> list(
            @RequestHeader("X-User-Id") Long userId) {
        return service.list(userId);
    }

    @PostMapping("/applications")
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplicationResponse create(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody JobApplicationRequest req) {
        return service.create(userId, req);
    }

    @PatchMapping("/applications/{id}/status")
    public JobApplicationResponse updateStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody StatusRequest req) {
        return service.updateStatus(userId, id, req.status());
    }
}