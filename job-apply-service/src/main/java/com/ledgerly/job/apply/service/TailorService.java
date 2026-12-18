package com.ledgerly.job.apply.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ledgerly.job.apply.model.JobApplication;
import com.ledgerly.job.apply.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;

import java.time.Instant;

// Full replacement for the TailorService sent Dec 17 1:49 PM.
// That version called resume.getExtractedText() and app.getDescription() —
// neither field exists. ResumeDocument stores fileBytes; JobApplication
// stored no JD at all (RawJob.jdText was discarded in saveAll).
// This version extracts resume text from bytes and reads app.jdText,
// which needs V7 + the saveAll one-liner in tailor-wiring-dec17.md.
@Service
@RequiredArgsConstructor
public class TailorService {
    private final JobApplicationRepository applications;
    private final ResumeDocumentRepository resumes;
    private final ResumeTextExtractor extractor;
    private final LlmService llmService;
    private final ObjectMapper mapper = new ObjectMapper();

    public JsonNode tailor(Long userId, Long applicationId, boolean force) throws Exception {
        JobApplication app = applications.findByIdAndUserId(applicationId, userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Application not found"));

        // Cache: never pay for the same tailor twice unless forced.
        if (!force && app.getTailoredJson() != null && !app.getTailoredJson().isBlank()) {
            return mapper.readTree(app.getTailoredJson());
        }

        if (app.getJdText() == null || app.getJdText().isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "No JD stored for this job (fetched before V7). Re-fetch the board, then tailor the new row.");
        }

        var resume = resumes.findByUserIdAndCurrentTrue(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.CONFLICT, "No current resume. Upload one first."));

        String resumeText = extractor.extract(resume.getFileBytes(), resume.getOriginalName());

        // Model routing (Dec 17 decision): Sonnet final tailor only for
        // strong matches, Haiku draft for everything else.
        int score = app.getMatchScore() == null ? 0 : app.getMatchScore();
        JsonNode result = score >= 80
            ? llmService.tailor(resumeText, app.getJdText())
            : llmService.tailorDraft(resumeText, app.getJdText());

        app.setTailoredJson(result.toString());
        app.setTailoredAt(Instant.now());
        applications.save(app);
        return result;
    }
}
