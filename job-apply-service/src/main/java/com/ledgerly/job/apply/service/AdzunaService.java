package com.ledgerly.job.apply.service;

import com.ledgerly.job.apply.dto.AdzunaSearchResponse;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class AdzunaService {

    private final JobSourceService jobSourceService;
    private final RestClient restClient;
    private final String appId;
    private final String appKey;

    public AdzunaService(
            JobSourceService jobSourceService,
            RestClient adzunaRestClient,
            @Value("${adzuna.api.app-id:adzuna-id}") String appId,
            @Value("${adzuna.api.app-key:adzuna-key}") String appKey) {
        this.jobSourceService = jobSourceService;
        this.restClient = adzunaRestClient;
        this.appId = appId;
        this.appKey = appKey;
    }

    @Transactional
    public JobSourceService.FetchResult searchAndSave(Long userId, String country,
                                                    int page, String query, String location) {
        AdzunaSearchResponse resp = searchJobs(country, page, query, location);
        if (resp == null || resp.results() == null) {
            return new JobSourceService.FetchResult(0, 0, 0, 0);
        }
        List<JobSourceService.RawJob> jobs = resp.results().stream()
            .map(r -> new JobSourceService.RawJob(
                r.company() != null ? r.company().displayName() : "Unknown",
                r.title(),
                r.redirectUrl(),
                r.description() != null ? r.description() : "",
                country + " " + (location != null ? location : ""),
                "ADZUNA"))
            .toList();
        return jobSourceService.saveAll(userId, jobs);
    }

    private AdzunaSearchResponse searchJobs(String country, int page, String keyword, String location) {
    try {

        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/{country}/search/{page}")
                        .queryParam("app_id", appId)
                        .queryParam("app_key", appKey)
                        .queryParamIfPresent("what", Optional.ofNullable(keyword).filter(s -> !s.isBlank()))
                        .queryParamIfPresent("where", Optional.ofNullable(location).filter(s -> !s.isBlank()))
                        .queryParam("results_per_page", 20)
                        .build(country, page))
                .retrieve()
                .body(AdzunaSearchResponse.class);

    } catch (RestClientResponseException ex) {
        System.out.println("Adzuna error " + ex.getStatusCode() + ": " + ex.getResponseBodyAsString());
        
        throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Adzuna API error (" + ex.getStatusCode() + "): " + ex.getResponseBodyAsString(),
                ex
        );
    }
}

}
