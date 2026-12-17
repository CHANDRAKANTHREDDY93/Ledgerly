package com.ledgerly.job.apply.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record AdzunaSearchResponse (
        long count,
        List<AdzunaJob> results
) {}