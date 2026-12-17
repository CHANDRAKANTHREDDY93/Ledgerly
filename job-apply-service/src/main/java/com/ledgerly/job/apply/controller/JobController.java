package com.ledgerly.job.apply.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

import com.ledgerly.job.apply.dto.JobApplicationResponse;
import com.ledgerly.job.apply.dto.StatusRequest;
import com.ledgerly.job.apply.dto.JobApplicationRequest;
import com.ledgerly.job.apply.service.JobApplicationService;
import com.ledgerly.job.apply.service.JobSourceService;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JobApplicationService service;
    private final JobSourceService jobSourceService;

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

    @PostMapping("/fetch/greenhouse")
    public JobSourceService.FetchResult fetchGreenhouse(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody List<String> boardTokens) {
        return jobSourceService.fetchGreenhouse(userId, boardTokens);
    }

    @PostMapping("/fetch/lever")
    public JobSourceService.FetchResult fetchLever(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody List<String> companySlugs) {
        return jobSourceService.fetchLever(userId, companySlugs);
    }

    @PostMapping("/applications/{id}/approve")
    public JobApplicationResponse approve(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        return service.approve(userId, id);
    }

    @PostMapping("/applications/{id}/reject")
    public JobApplicationResponse reject(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        return service.reject(userId, id);
    }
}