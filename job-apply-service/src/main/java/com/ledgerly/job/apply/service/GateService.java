package com.ledgerly.job.apply.service;

import com.ledgerly.job.apply.model.CandidateProfile;
import com.ledgerly.job.apply.model.JobApplication;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;

/**
 * Gate checks run before a job can enter the approval queue / auto-apply.
 * Pure logic: no repository dependency, so it compiles against the current
 * entities (CandidateProfile, JobApplication) as-is.
 *
 * Order: duplicate -> blocklist -> sponsorship -> salary -> stack fit.
 * Fail = skip + reason stored on the application (gate_status/gate_reason).
 */
@Service
public class GateService {

    public record GateResult(boolean pass, String status, String reason) {
        static GateResult pass(String reason) {
            return new GateResult(true, "PASS", reason);
        }
        static GateResult fail(String reason) {
            return new GateResult(false, "FAIL", reason);
        }
    }

    // JD phrases that mean "we will not sponsor" — fail only if the user
    // actually needs sponsorship (see needsSponsorship).
    private static final List<String> NO_SPONSORSHIP_PHRASES = List.of(
            "no sponsorship",
            "not sponsor",
            "unable to sponsor",
            "will not sponsor",
            "without sponsorship",
            "no visa sponsorship",
            "us citizens only",
            "u.s. citizens only",
            "citizens only",
            "green card holders only",
            "permanent residents only",
            "must be authorized to work in the united states without",
            "security clearance required",
            "active security clearance",
            "must hold a security clearance"
    );

    /**
     * @param profile        candidate profile (minSalary, blockedCompanies,
     *                       matchThreshold, usStatus)
     * @param company        job company
     * @param jdText         full job description text (may be null)
     * @param salaryMax      posted salary maximum, null if not posted
     * @param matchScore     MatchService score 0-100, null if not scored yet
     * @param alreadyApplied duplicate check result (same user+company+title)
     */
    public GateResult evaluate(CandidateProfile profile,
                               String company,
                               String jdText,
                               Integer salaryMax,
                               Integer matchScore,
                               boolean alreadyApplied) {

        // 1. Duplicate
        if (alreadyApplied) {
            return GateResult.fail("Duplicate: already applied to this company + title");
        }

        // 2. Blocklist (comma or newline separated, case-insensitive)
        if (company != null && profile.getBlockedCompanies() != null) {
            String target = company.trim().toLowerCase(Locale.ROOT);
            boolean blocked = Arrays.stream(profile.getBlockedCompanies().split("[,\\n]"))
                    .map(s -> s.trim().toLowerCase(Locale.ROOT))
                    .filter(s -> !s.isEmpty())
                    .anyMatch(target::equals);
            if (blocked) {
                return GateResult.fail("Blocked company: " + company);
            }
        }

        // 3. Salary — only when both sides state a number.
        //    No salary posted = pass (flagged in reason).
        if (profile.getMinSalary() != null && salaryMax != null
                && salaryMax < profile.getMinSalary()) {
            return GateResult.fail("Salary: posted max " + salaryMax
                    + " below your minimum " + profile.getMinSalary());
        }

        // 4. Sponsorship — only gates users who need sponsorship.
        //    Citizens / GC / H-4 EAD / L-2 EAD pass regardless of JD wording.
        //    Silent JD passes (answer sponsorship honestly on the form).
        if (needsSponsorship(profile.getUsStatus()) && jdText != null) {
            String jd = jdText.toLowerCase(Locale.ROOT);
            for (String phrase : NO_SPONSORSHIP_PHRASES) {
                if (jd.contains(phrase)) {
                    return GateResult.fail("Sponsorship: JD says \"" + phrase + "\"");
                }
            }
        }

        

        // 5. Stack fit — only when scored. Unscored passes to approval queue;
        //    auto-apply should require a score (enforce at submit time).
        int threshold = profile.getMatchThreshold() > 0 ? profile.getMatchThreshold() : 60;
        if (matchScore != null && matchScore < threshold) {
            return GateResult.fail("Stack fit: match " + matchScore
                    + " below threshold " + threshold);
        }

        StringBuilder notes = new StringBuilder("All gates passed");
        if (salaryMax == null) notes.append("; salary not posted");
        if (matchScore == null) notes.append("; not scored yet");
        return GateResult.pass(notes.toString());
    }

    /** Stamp the result onto the application row before saving. */
    public void applyTo(JobApplication app, GateResult result, Integer matchScore) {
        app.setGateStatus(result.status());
        app.setGateReason(result.reason());
        app.setMatchScore(matchScore);
    }

    /**
     * Who needs an employer to sponsor? H-1B / F-1 OPT / STEM OPT / CPT / TN.
     * Citizen, Green Card, H-4 EAD, L-2 EAD do not. Unknown status = do not
     * gate (never silently skip a job on a guess).
     */
    static boolean needsSponsorship(String usStatus) {
    if (usStatus == null) return false;
    String s = usStatus.toUpperCase(Locale.ROOT)
            .replace("-", "")
            .replace(" ", "");
    return s.contains("H1B") || s.contains("OPT") || s.contains("CPT")
            || s.equals("TN") || s.contains("F1")
            || s.contains("SPONSOR");
    }
}
