package com.ledgerly.job.apply.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ledgerly.job.apply.dto.MatchRequest;
import com.ledgerly.job.apply.model.JobApplication;
import com.ledgerly.job.apply.model.JobStatus;
import com.ledgerly.job.apply.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Fetches jobs from public Greenhouse / Lever boards (no API key),
 * dedupes, scores with MatchService, runs GateService, saves as SAVED.
 */
@Service
@RequiredArgsConstructor
public class JobSourceService {

    private final JobApplicationRepository repo;
    private final CandidateProfileRepository profileRepo;
    private final ResumeDocumentRepository resumeDocRepo;
    private final MatchService matchService;
    private final GateService gateService;
    private final RestTemplate http = new RestTemplate();
    private final ObjectMapper mapper = new ObjectMapper();

    public record FetchResult(int fetched,
        int saved,
        int skippedDuplicate,
        int gateFailed
    ) {}
    public record RawJob(String company, String title, String url, String jdText, String location, String source) {}

    @Transactional
    public FetchResult fetchGreenhouse(Long userId, List<String> boardTokens) {
        List<RawJob> jobs = new ArrayList<>();
        for (String token : boardTokens) {
            try {
                String url = "https://boards-api.greenhouse.io/v1/boards/" + token + "/jobs?content=true";
                JsonNode root = mapper.readTree(http.getForObject(url, String.class));
                for (JsonNode j : root.path("jobs")) {
                   jobs.add(new RawJob(token,
                        j.path("title").asText(),
                        j.path("absolute_url").asText(),
                        stripHtml(j.path("content").asText()),
                        j.path("location").path("name").asText(), "GREENHOUSE"
                    ));
                }
            } catch (Exception ignored) { /* one bad board must not kill the sweep */ }
        }
        return saveAll(userId, jobs);
    }

    @Transactional
    public FetchResult fetchLever(Long userId, List<String> companySlugs) {
        List<RawJob> jobs = new ArrayList<>();
        for (String slug : companySlugs) {
            try {
                String url = "https://api.lever.co/v0/postings/" + slug + "?mode=json";
                JsonNode root = mapper.readTree(http.getForObject(url, String.class));
                for (JsonNode j : root) {
                       jobs.add(new RawJob(slug,
                        j.path("text").asText(),
                        j.path("hostedUrl").asText(),
                        stripHtml(j.path("description").asText()) + " " + leverLists(j),
                        j.path("categories").path("location").asText(),
                        "LEVER")
                    );
                }
            } catch (Exception ignored) { }
        }
        return saveAll(userId, jobs);
    }

    private String leverLists(JsonNode j) {
        StringBuilder sb = new StringBuilder();
        for (JsonNode list : j.path("lists")) {
            sb.append(list.path("text").asText()).append(' ');
            sb.append(stripHtml(list.path("content").asText())).append(' ');
        }
        return sb.toString();
    }

    public FetchResult saveAll(Long userId, List<RawJob> jobs) {
        var profile = profileRepo.findByUserId(userId).orElse(null);
        int saved = 0, dup = 0, gateFailed = 0;
        for (RawJob j : jobs) {
            if (j.title() == null || j.title().isBlank()) 
                continue;
            boolean exists = repo.existsByUserIdAndCompanyIgnoreCaseAndTitleIgnoreCase(
                    userId, j.company(), j.title());

            if (exists) { 
                dup++; continue; 
            }

            Integer score = null;
            try {
                score = matchService.match(userId,
                        new MatchRequest(j.company(), j.title(), j.jdText())).score();
            } catch (Exception ignored) {

            }
            var doc = resumeDocRepo.findByUserIdAndCurrentTrue(userId).orElse(null);
            JobApplication app = JobApplication.builder()
                    .userId(userId).company(j.company()).title(j.title())
                    .url(j.url()).source(j.source()).status(JobStatus.SAVED)
                    .createdAt(Instant.now())
                    .resumeDocumentId(doc != null ? doc.getId() : null)
                    .resumeVersion(doc != null ? doc.getVersion() : null)
                    .resumeName(doc != null ? doc.getOriginalName() : null)
                    .location(j.location())
                    .jobCountry(GateService.classifyCountry(j.location()))
                    .build();

            if (profile != null) {
                var result = gateService.evaluate(profile, j.company(), j.jdText(), null, score, false, j.location());
                gateService.applyTo(app, result, score);
                if (!result.pass()) { 
                    gateFailed++; 
                } else if(profile.isAutoApply()) {
                    app.setStatus(JobStatus.APPROVED);
                    app.setApprovedAt(Instant.now());
                } else {
                    app.setStatus(JobStatus.PENDING_APPROVAL);
                }
            } else {
                app.setMatchScore(score);
            }
            repo.save(app);
            saved++;
        }
        return new FetchResult(jobs.size(), saved, dup, gateFailed);
    }

    private String stripHtml(String html) {
        if (html == null) 
            return "";

        return html.replaceAll("<[^>]+>", " ")
                   .replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
                   .replaceAll("\\s+", " ").trim();
    }
}
