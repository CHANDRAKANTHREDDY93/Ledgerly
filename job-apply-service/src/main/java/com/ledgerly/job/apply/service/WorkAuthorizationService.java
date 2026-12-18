package com.ledgerly.job.apply.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Work-authorization options per country.
 *
 * US / GB / IN / CA are static (no LLM call, works with no API key).
 * Any other country goes through the LLM prompt once, then is cached
 * in memory. If the LLM is unavailable or returns junk, a generic
 * fallback list is returned and NOT cached, so the next request after
 * the key is added retries the LLM.
 *
 * Values are UPPER_SNAKE. A status that needs an employer to sponsor
 * ends in _SPONSOR, which is what GateService.needsSponsorship checks.
 * Never create a value containing SPONSOR for a no-sponsorship status.
 */
@Service
public class WorkAuthorizationService {

    private static final Logger log =
            LoggerFactory.getLogger(WorkAuthorizationService.class);

    public record Option(String value, String label, boolean needsSponsorship) {}

    public record Response(String country, String source, List<Option> options) {}

    private static final Map<String, List<Option>> STATIC = Map.of(
            "US", List.of(
                    new Option("CITIZEN", "US Citizen", false),
                    new Option("GREEN_CARD", "Green Card", false),
                    new Option("H1B", "H-1B (needs sponsorship)", true),
                    new Option("H4_EAD", "H-4 EAD", false),
                    new Option("F1_OPT", "F-1 OPT", true),
                    new Option("STEM_OPT", "STEM OPT", true),
                    new Option("DAY1_CPT", "Day 1 CPT", true),
                    new Option("TN", "TN", true),
                    new Option("OTHER", "Other", false)),
            "GB", List.of(
                    new Option("BRITISH_CITIZEN", "British Citizen", false),
                    new Option("SETTLED_STATUS_ILR", "Settled Status / ILR", false),
                    new Option("SKILLED_WORKER_SPONSOR", "Skilled Worker (needs sponsorship)", true),
                    new Option("GRADUATE_VISA", "Graduate Visa", false),
                    new Option("DEPENDANT", "Dependant", false),
                    new Option("STUDENT", "Student", false),
                    new Option("OTHER", "Other", false)),
            "IN", List.of(
                    new Option("INDIAN_CITIZEN", "Indian Citizen", false),
                    new Option("OCI", "OCI", false),
                    new Option("NRI", "NRI", false),
                    new Option("OTHER", "Other", false)),
            "CA", List.of(
                    new Option("CANADIAN_CITIZEN", "Canadian Citizen", false),
                    new Option("PERMANENT_RESIDENT", "Permanent Resident", false),
                    new Option("WORK_PERMIT_SPONSOR", "Work Permit (needs sponsorship)", true),
                    new Option("PGWP", "PGWP", false),
                    new Option("SPOUSAL_OPEN_WORK_PERMIT", "Spousal Open Work Permit", false),
                    new Option("STUDENT", "Student", false),
                    new Option("OTHER", "Other", false)));

    private static final List<Option> GENERIC = List.of(
            new Option("CITIZEN", "Citizen", false),
            new Option("PERMANENT_RESIDENT", "Permanent Resident", false),
            new Option("WORK_PERMIT_SPONSOR", "Work Permit (needs sponsorship)", true),
            new Option("STUDENT_POST_STUDY", "Student / Post-study", false),
            new Option("OTHER", "Other", false));

    private final LlmService llmService;
    private final Map<String, Response> cache = new ConcurrentHashMap<>();

    public WorkAuthorizationService(LlmService llmService) {
        this.llmService = llmService;
    }

    public Response options(String rawCountry) {
        String country = normalize(rawCountry);

        List<Option> known = STATIC.get(country);
        if (known != null) {
            return new Response(country, "STATIC", known);
        }

        Response cached = cache.get(country);
        if (cached != null) {
            return cached;
        }

        try {
            List<Option> parsed = parse(llmService.workAuthorization(country));
            if (parsed.size() >= 3) {
                Response response = new Response(country, "LLM", parsed);
                cache.put(country, response);
                return response;
            }
            log.warn("Work-auth LLM returned too few options for {}", country);
        } catch (Exception e) {
            // No key yet, LLM down, or bad JSON: generic list, not cached.
            log.warn("Work-auth LLM unavailable for {}: {}", country, e.getMessage());
        }
        return new Response(country, "FALLBACK", GENERIC);
    }

    private List<Option> parse(JsonNode root) {
        List<Option> out = new ArrayList<>();
        Set<String> seen = new LinkedHashSet<>();
        for (JsonNode node : root.path("options")) {
            if (out.size() >= 12) break;
            String label = node.path("label").asText("").trim();
            boolean needsSponsorship = node.path("needsSponsorship").asBoolean(false);
            String value = node.path("value").asText("")
                    .trim().toUpperCase(Locale.ROOT)
                    .replaceAll("[^A-Z0-9]+", "_")
                    .replaceAll("^_+|_+$", "");
            if (label.isEmpty() || label.length() > 60 || value.length() < 2) continue;
            if (needsSponsorship && !value.endsWith("_SPONSOR")) {
                value = value + "_SPONSOR";
            }
            if (value.length() > 60 || !seen.add(value)) continue;
            out.add(new Option(value, label, needsSponsorship));
        }
        if (seen.add("OTHER")) {
            out.add(new Option("OTHER", "Other", false));
        }
        return out;
    }

    private String normalize(String raw) {
        if (raw == null) return "US";
        String c = raw.trim().toUpperCase(Locale.ROOT);
        return switch (c) {
            case "UK", "GBR", "UNITED KINGDOM", "ENGLAND" -> "GB";
            case "USA", "UNITED STATES" -> "US";
            case "INDIA" -> "IN";
            case "CANADA" -> "CA";
            default -> c.matches("[A-Z]{2}") ? c : "US";
        };
    }
}
