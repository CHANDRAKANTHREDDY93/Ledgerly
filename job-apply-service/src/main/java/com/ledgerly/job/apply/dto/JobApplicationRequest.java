package com.ledgerly.job.apply.dto;

import jakarta.validation.constraints.NotBlank;

import com.ledgerly.job.apply.model.JobStatus;

public record JobApplicationRequest(
        @NotBlank String company, @NotBlank String title,
        String url, String source, JobStatus status, String notes) {}