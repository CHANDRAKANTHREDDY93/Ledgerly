package com.ledgerly.job.apply.dto;

import com.ledgerly.job.apply.model.ResumeDocument;
import com.ledgerly.job.apply.model.CandidateProfile;

public record ProfileResponse(Long userId, String fullName, String email, String phone,
        String city, String state, String zip, String linkedinUrl,
        String usStatus, boolean profileConfirmed,
        String educationJson, String experienceJson, String skillsJson,
        Long resumeId, Integer resumeVersion, String resumeName) {

    public static ProfileResponse from(CandidateProfile p, ResumeDocument d) {
        return new ProfileResponse(p.getUserId(), p.getFullName(), p.getEmail(),
            p.getPhone(), p.getCity(), p.getState(), p.getZip(), p.getLinkedinUrl(),
            p.getUsStatus(), p.isProfileConfirmed(),
            p.getEducationJson(), p.getExperienceJson(), p.getSkillsJson(),
            d == null ? null : d.getId(),
            d == null ? null : d.getVersion(),
            d == null ? null : d.getOriginalName());
    }
}
