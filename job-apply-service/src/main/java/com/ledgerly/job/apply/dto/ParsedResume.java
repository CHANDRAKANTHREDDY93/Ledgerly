package com.ledgerly.job.apply.dto;

import java.util.List;

public record ParsedResume(
    String fullName, String email, String phone,
    String city, String state, String zip,
    String linkedinUrl, List<String> skills,
    List<String> experienceLines, List<String> educationLines) {}
