package com.ledgerly.job.apply.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class LlmService {

    private final RestClient http = RestClient.create("https://api.anthropic.com");
    private final ObjectMapper mapper = new ObjectMapper();
    private final PromptLoader promptLoader;

    @Value("${llm.api-key:}")
    private String apiKey;

    @Value("${llm.models.parse:claude-haiku-5-5}")
    private String parseModel;

    @Value("${llm.models.match:claude-haiku-5-5}")
    private String matchModel;

    @Value("${llm.models.tailor-draft:claude-haiku-5-5}")
    private String tailorDraftModel;

    @Value("${llm.models.tailor:claude-sonnet-5-5}")
    private String tailorModel;

    public LlmService(PromptLoader promptLoader) {
        this.promptLoader = promptLoader;
    }

    public JsonNode parseResume(String resumeText) throws Exception {
        String prompt = promptLoader.load("resume-parse", Map.of(
                "resumeText", resumeText
        ));
        return completeJson(parseModel, prompt, 10000);
    }

    public JsonNode match(String resumeText, String jobDescription) throws Exception {
        String prompt = promptLoader.load("job-match", Map.of(
                "resumeText", resumeText,
                "jobDescription", jobDescription
        ));
        return completeJson(matchModel, prompt, 1500);
    }

    public JsonNode tailorDraft(String resumeText, String jobDescription) throws Exception {
        String prompt = promptLoader.load("resume-tailor", Map.of(
                "resumeText", resumeText,
                "jobDescription", jobDescription
        ));
        return completeJson(tailorDraftModel, prompt, 5000);
    }

    public JsonNode tailor(String resumeText, String jobDescription) throws Exception {
        String prompt = promptLoader.load("resume-tailor", Map.of(
                "resumeText", resumeText,
                "jobDescription", jobDescription
        ));
        return completeJson(tailorModel, prompt, 6000);
    }

    public JsonNode workAuthorization(String country) throws Exception {
        String prompt = promptLoader.load("work-authorization", Map.of(
            "country", country
        ));

        return completeJson(parseModel, prompt, 700);
    }

    public JsonNode formAnswers(String candidateFacts, String questions)
        throws Exception {
        String prompt = promptLoader.load("form-answers", Map.of(
            "candidateFacts", candidateFacts,
            "savedAnswers", "{}",
            "questions", questions));
        
        return completeJson(parseModel, prompt, 2000);
    }

    private JsonNode completeJson(String model, String prompt, int maxTokens) throws Exception {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("ANTHROPIC_API_KEY not set");
        }

        Map<String, Object> body = Map.of(
                "model", model,
                "max_tokens", maxTokens,
                "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        String raw = http.post().uri("/v1/messages")
                .header("x-api-key", apiKey)
                .header("anthropic-version", "2023-06-01")
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);

        StringBuilder sb=new StringBuilder();
        System.out.println("String Builder " + sb);
        for(JsonNode b:mapper.readTree(raw).path("content")) {
            if("text".equals(b.path("type").asText())) {
                sb.append(b.path("text").asText());
            }
        }
        
        String text = sb.toString();
        System.out.println("Text = " + text);

        int start = text.indexOf('{');
        int end = text.lastIndexOf('}');
        if (start < 0 || end <= start) {
            throw new IllegalStateException("LLM did not return JSON");
        }
        return mapper.readTree(text.substring(start, end + 1));
    }
}
