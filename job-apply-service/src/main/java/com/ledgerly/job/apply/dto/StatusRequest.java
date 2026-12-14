package com.ledgerly.job.apply.dto;

import jakarta.validation.constraints.NotNull;
import com.ledgerly.job.apply.model.JobStatus;

public record StatusRequest(@NotNull JobStatus status) {}