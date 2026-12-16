package com.ledgerly.job.apply.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ledgerly.job.apply.dto.MatchRequest;
import com.ledgerly.job.apply.dto.MatchResponse;
import com.ledgerly.job.apply.model.CandidateProfile;
import com.ledgerly.job.apply.repository.CandidateProfileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.Comparator;
import java.util.regex.Matcher;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class MatchService {

    // JD skills we recognise. Your profile skills decide matched vs missing,
    // so listing a skill here never claims you have it.
    private static final List<String> DICTIONARY = List.of(
            "Java", "Spring Boot", "Spring", "React", "Angular", "AngularJS",
            "TypeScript", "JavaScript", "Node.js", "Python", "Go", "C#", ".NET",
            "MongoDB", "PostgreSQL", "MySQL", "SQL", "Redis", "Kafka",
            "AWS", "Azure", "GCP", "Docker", "Kubernetes", "GraphQL", "REST",
            "Microservices", "React Native", "Machine Learning", "Terraform");

    private final CandidateProfileRepository profileRepo;
    private final ObjectMapper mapper;
    private final RestTemplate http;
    private final String apiKey;
    private final String model;

    public MatchService(CandidateProfileRepository profileRepo,
                        ObjectMapper mapper,
                        @Value("${llm.api-key:}") String apiKey,
                        @Value("${llm.model:claude-haiku-5-5}") String model) {
        this.profileRepo = profileRepo;
        this.mapper = mapper;
        this.apiKey = apiKey;
        this.model = model;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5_000);
        factory.setReadTimeout(30_000);
        this.http = new RestTemplate(factory);
    }

    public MatchResponse match(Long userId, MatchRequest req) {
        if (req == null || req.jdText() == null || req.jdText().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Paste the job description first");
        }
        String jd = req.jdText().length() > 12_000
                ? req.jdText().substring(0, 12_000) : req.jdText();

        CandidateProfile profile = profileRepo.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        NOT_FOUND, "Upload your resume first"));

        List<String> mySkills = readSkills(profile.getSkillsJson());
        List<String> jdSkills = scan(jd);
        List<String> matched = jdSkills.stream()
                .filter(s -> mySkills.stream().anyMatch(s::equalsIgnoreCase)).toList();
        List<String> missing = jdSkills.stream()
                .filter(s -> mySkills.stream().noneMatch(s::equalsIgnoreCase)).toList();
        int score = jdSkills.isEmpty() ? 0
                : (int) Math.round(100.0 * matched.size() / jdSkills.size());

        if (apiKey == null || apiKey.isBlank()) {
            return new MatchResponse(score, matched, missing, List.of(), "deterministic");
        }
        try {
            List<String> bullets = callAnthropic(profile, jd, matched, missing);
            return new MatchResponse(score, matched, missing, bullets, "llm");
        } catch (Exception e) {
            // Never fail the request because the LLM did. Score still returns.
            return new MatchResponse(score, matched, missing, List.of(), "deterministic");
        }
    }

    private List<String> callAnthropic(CandidateProfile p, String jd,
                                       List<String> matched, List<String> missing)
            throws Exception {
        String system = """
                You tailor resume bullets to a job description.
                Use ONLY the candidate facts provided. Never add a skill,
                employer, title, date, metric, or technology not in the facts.
                Missing skills stay missing - never imply the candidate has them.
                Reply with JSON only, no markdown fences:
                {"tailoredBullets": ["...", "..."]}
                3-5 bullets, each tied to a real fact and a JD need.""";

        String user = "CANDIDATE SKILLS: " + p.getSkillsJson()
                + "\nCANDIDATE EXPERIENCE: " + p.getExperienceJson()
                + "\nMATCHED SKILLS: " + matched
                + "\nMISSING SKILLS (do not claim): " + missing
                + "\nJOB DESCRIPTION:\n" + jd;

        Map<String, Object> body = Map.of(
                "model", model,
                "max_tokens", 1024,
                "system", system,
                "messages", List.of(Map.of("role", "user", "content", user)));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-api-key", apiKey);
        headers.set("anthropic-version", "2023-06-01");

        String raw = http.postForObject(
                "https://api.anthropic.com/v1/messages",
                new HttpEntity<>(body, headers), String.class);

        JsonNode content = mapper.readTree(raw).path("content");
        for (JsonNode block : content) {
            if ("text".equals(block.path("type").asText())) {
                String text = block.path("text").asText()
                        .replaceAll("(?s)^```(?:json)?\\s*|\\s*```$", "").trim();
                List<String> bullets = new ArrayList<>();
                for (JsonNode b : mapper.readTree(text).path("tailoredBullets")) {
                    bullets.add(b.asText());
                }
                return bullets;
            }
        }
        return List.of();
    }

    private List<String> readSkills(String skillsJson) {
        List<String> out = new ArrayList<>();
        if (skillsJson == null || skillsJson.isBlank()) return out;
        try {
            for (JsonNode n : mapper.readTree(skillsJson)) {
                out.add(n.isTextual() ? n.asText() : n.path("name").asText());
            }
        } catch (Exception ignored) {
            // Unparseable skills = empty list; score drops, nothing invented.
        }
        out.removeIf(String::isBlank);
        return out;
    }

    private List<String> scan(String jd) {
        StringBuilder masked = new StringBuilder(jd.toLowerCase(Locale.ROOT));
        List<String> found = new ArrayList<>();
        List<String> byLength = DICTIONARY.stream()
                .sorted(Comparator.comparingInt(String::length).reversed())
                .toList();
        for (String skill : byLength) {
            Pattern p = Pattern.compile(
                    "(?<![a-z0-9])" + Pattern.quote(skill.toLowerCase(Locale.ROOT))
                            + "(?![a-z0-9])");
            Matcher m = p.matcher(masked);
            List<int[]> spans = new ArrayList<>();
            while (m.find()) {
                spans.add(new int[]{m.start(), m.end()});
            }
            if (!spans.isEmpty()) {
                found.add(skill);
                for (int[] span : spans) {
                    for (int i = span[0]; i < span[1]; i++) {
                        masked.setCharAt(i, ' ');
                    }
                }
            }
        }
        // Keep dictionary order so the UI chips stay stable.
        return DICTIONARY.stream().filter(found::contains).toList();
    }
}
