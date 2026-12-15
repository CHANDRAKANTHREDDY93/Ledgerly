package com.ledgerly.job.apply.dto;

import com.ledgerly.job.apply.model.ResumeDocument;
import java.time.Instant;

public record ResumeVersionResponse(Long id, int version, String originalName,
        long sizeBytes, String sha256, boolean current, Instant createdAt) {

    public static ResumeVersionResponse from(ResumeDocument d) {

        return new ResumeVersionResponse(d.getId(), d.getVersion(),
            d.getOriginalName(), d.getSizeBytes(), d.getSha256(),
            d.isCurrent(), d.getCreatedAt());
    }
}