package com.ledgerly.job.apply.dto;

import java.time.Instant;
import com.ledgerly.job.apply.model.JobStatus;
import com.ledgerly.job.apply.model.JobApplication;
import com.ledgerly.job.apply.dto.JobApplicationResponse;


public record JobApplicationResponse(
        Long id, String company, String title, String url,
        String source, JobStatus status, Instant appliedAt,
        String notes, Long resumeDocumentId, Integer resumeVersion,
        String resumeName, String gateStatus, String gateReason, int matchScore
    ) {
    public static JobApplicationResponse from(JobApplication jobApp) {
        return new JobApplicationResponse(jobApp.getId(),
            jobApp.getCompany(),
            jobApp.getTitle(),
            jobApp.getUrl(),
            jobApp.getSource(),
            jobApp.getStatus(),
            jobApp.getAppliedAt(),
            jobApp.getNotes(),
            jobApp.getResumeDocumentId(),
            jobApp.getResumeVersion(),
            jobApp.getResumeName(),
            jobApp.getGateStatus(),
            jobApp.getGateReason(),
            jobApp.getMatchScore()
        );
    }
}