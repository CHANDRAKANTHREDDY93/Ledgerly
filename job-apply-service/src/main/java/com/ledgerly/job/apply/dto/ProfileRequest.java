package com.ledgerly.job.apply.dto;

public record ProfileRequest(
    String fullName,
    String email,
    String phone,
    String city,
    String state,
    String zip,
    String linkedinUrl,
    String usStatus,
    String educationJson,
    String experienceJson,
    String skillsJson
){}
