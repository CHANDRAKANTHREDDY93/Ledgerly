package com.ledgerly.job.apply.dto;

import java.time.Instant;
import com.ledgerly.job.apply.model.JobStatus;
import com.ledgerly.job.apply.model.JobApplication;
import com.ledgerly.job.apply.dto.JobApplicationResponse;


public record JobApplicationResponse(
        Long id, String company, String title, String url,
        String source, JobStatus status, Instant appliedAt, String notes) {
    public static JobApplicationResponse from(JobApplication j) {
        return new JobApplicationResponse(j.getId(), j.getCompany(),
            j.getTitle(), j.getUrl(), j.getSource(), j.getStatus(),
            j.getAppliedAt(), j.getNotes());
    }
}