package com.ledgerly.job.apply.controller;

import com.ledgerly.job.apply.dto.MatchRequest;
import com.ledgerly.job.apply.dto.MatchResponse;
import com.ledgerly.job.apply.service.MatchService;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    @PostMapping("/match")
    public MatchResponse match(@RequestHeader("X-User-Id") Long userId,
                               @RequestBody MatchRequest req) {
        return matchService.match(userId, req);
    }
}
