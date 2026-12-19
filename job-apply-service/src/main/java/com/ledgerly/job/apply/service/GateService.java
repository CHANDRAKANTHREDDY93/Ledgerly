package com.ledgerly.job.apply.service;

import com.ledgerly.job.apply.model.CandidateProfile;
import com.ledgerly.job.apply.model.JobApplication;
import org.springframework.stereotype.Service;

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

    public static String classifyCountry(String location) {
        if (location == null || location.isBlank()) return null;
        String s = location.toLowerCase(java.util.Locale.ROOT);
        if (s.contains("vancouver, wa") || s.contains("toronto, oh")
                || s.contains("london, ky")) return "US";
        if (java.util.regex.Pattern.compile("\\bindia\\b").matcher(s).find()
                || s.contains("hyderabad") || s.contains("bengaluru")
                || s.contains("bangalore") || s.contains("pune")
                || s.contains("chennai") || s.contains("mumbai")
                || s.contains("gurgaon") || s.contains("gurugram")
                || s.contains("noida") || s.contains("delhi")
                || s.contains("kolkata") || s.contains("ahmedabad")
                || s.contains("jaipur") || s.contains("kochi")
                || s.contains("coimbatore") || s.contains("indore")
                || s.contains("lucknow") || s.contains("bhubaneswar")
                || s.contains("visakhapatnam") || s.contains("nagpur")
                || s.contains("surat") || s.contains("vadodara")
                || s.contains("thiruvananthapuram")) 

                return "IN";
            
            if (s.contains("united kingdom") || s.endsWith(", uk")
                || s.contains("london, uk")
                || java.util.regex.Pattern.compile("\\buk\\b").matcher(s).find())

            return "GB";
        if (s.contains("canada") || s.contains("toronto")
                || s.contains("vancouver") || s.contains("montreal")
                || s.contains("ottawa") || s.contains("calgary")
                || s.contains("edmonton") || s.contains("winnipeg")
                || s.contains("halifax") || s.contains("waterloo, ontario"))

            return "CA"; // no bare ", ca" rule: "San Jose, CA" is California
        if (java.util.regex.Pattern.compile(
                "\\b(united states|usa|u\\.s\\.a?\\.?|us)\\b").matcher(s).find()
                || java.util.regex.Pattern.compile(
                ",\\s*(al|ak|az|ar|ca|co|ct|de|dc|fl|ga|hi|id|il|in|ia|ks|ky|la|"
            + "me|md|ma|mi|mn|ms|mo|mt|ne|nv|nh|nj|nm|ny|nc|nd|oh|ok|or|pa|ri|"
            + "sc|sd|tn|tx|ut|vt|va|wa|wv|wi|wy)\\b").matcher(s).find()
                || java.util.regex.Pattern.compile(
                "\\b(alabama|alaska|arizona|arkansas|california|colorado|"
            + "connecticut|delaware|district of columbia|florida|hawaii|"
            + "idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|"
            + "maryland|massachusetts|michigan|minnesota|mississippi|missouri|"
            + "montana|nebraska|nevada|new hampshire|new jersey|new mexico|"
            + "new york|north carolina|north dakota|ohio|oklahoma|oregon|"
            + "pennsylvania|rhode island|south carolina|south dakota|tennessee|"
            + "texas|utah|vermont|virginia|washington|west virginia|wisconsin|"
            + "wyoming)\\b").matcher(s).find()
            || s.contains("remote - us") || s.contains("us remote")
            || s.contains("remote (us"))
             
            return "US";
            return null; // bare "Remote", bare city, anything else — never guess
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
                               boolean alreadyApplied,
                               String location) {

        // 1. Duplicate
        if (alreadyApplied) {
            return GateResult.fail("Duplicate: already applied to this company + title");
        }

        String jobCountry = classifyCountry(location);
        String profileCountry = profile.getCountry() == null ? "US" : profile.getCountry().toUpperCase(java.util.Locale.ROOT);
        if (jobCountry != null && !jobCountry.equals(profileCountry)) {
            return GateResult.fail("Location: " + location + " (" + jobCountry
                + ") outside profile country " + profileCountry);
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
