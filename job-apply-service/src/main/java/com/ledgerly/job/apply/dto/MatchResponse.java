package com.ledgerly.job.apply.dto;

import java.util.List;

public record MatchResponse(
        int score,
        List<String> matchedSkills,
        List<String> missingSkills,
        List<String> tailoredBullets,
        String mode            // "llm" or "deterministic"
) {}