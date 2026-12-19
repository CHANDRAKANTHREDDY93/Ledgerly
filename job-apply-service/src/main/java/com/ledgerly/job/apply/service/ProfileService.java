package com.ledgerly.job.apply.service;

import com.ledgerly.job.apply.dto.*;
import com.ledgerly.job.apply.model.*;
import com.ledgerly.job.apply.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;

import java.io.IOException;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.HexFormat;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProfileService {

    private final CandidateProfileRepository profileRepo;
    private final ResumeDocumentRepository resumeRepo;
    private final ResumeParser parser;
    private final ResumeTextExtractor extractor;
    private final LlmService llmService;
    private final JobApplicationRepository jobApplicationRepository;
    ObjectMapper mapper = new ObjectMapper();

    public ProfileResponse get(Long userId) {
        CandidateProfile p = profileRepo.findByUserId(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "No profile yet - upload resume first"));
        ResumeDocument current = resumeRepo
            .findFirstByUserIdOrderByVersionDesc(userId).orElse(null);
        return ProfileResponse.from(p, current);
    }

    @Transactional
    public ProfileResponse save(Long userId, ProfileRequest r) {
        if (r.usStatus() != null && !r.usStatus().matches("[A-Z0-9_]{2,60}")) {
               throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "usStatus must be UPPER_SNAKE_CASE");
        }
         
        if  (r.country()  != null && !r.country().matches("[A-Z]{2}")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "country must be ISO-2 uppercase");
        }

        CandidateProfile profile = profileRepo.findByUserId(userId)
            .orElseGet(CandidateProfile::new);
        if (profile.getId() == null) {
            profile.setUserId(userId);
            profile.setCreatedAt(Instant.now());
        }
        profile.setFullName(r.fullName());
        profile.setEmail(r.email());
        profile.setPhone(r.phone());
        profile.setCity(r.city());
        profile.setState(r.state());
        profile.setZip(r.zip());
        profile.setLinkedinUrl(r.linkedinUrl());
        profile.setUsStatus(r.usStatus());
        profile.setEducationJson(r.educationJson());
        profile.setExperienceJson(r.experienceJson());
        profile.setSkillsJson(r.skillsJson());

        if (r.country() != null) {
            profile.setCountry(r.country());
        }

        if (r.noticePeriod() != null) {
            profile.setNoticePeriod(r.noticePeriod().trim());
        }

        if (r.acceptedLocations() != null) {
            profile.setAcceptedLocations(r.acceptedLocations().trim());
        }

        if (r.eeoGender() != null) {
            profile.setEeoGender(r.eeoGender().trim());
        }

        if (r.eeoRace() != null) {
            profile.setEeoRace(r.eeoRace().trim());
        }

        if (r.eeoVeteran() != null) {
            profile.setEeoVeteran(r.eeoVeteran().trim());
        }

        if (r.eeoDisability() != null) {
            profile.setEeoDisability(r.eeoDisability().trim());
        }

        profile.setProfileConfirmed(true);   // user checked it and hit Save
        profile.setUpdatedAt(Instant.now());
        profileRepo.save(profile);
    
        ResumeDocument current = resumeRepo
            .findFirstByUserIdOrderByVersionDesc(userId).orElse(null);

        return ProfileResponse.from(profile, current);
    }

    public List<ResumeVersionResponse> listResumes(Long userId) {
        return resumeRepo.findByUserIdOrderByVersionDesc(userId)
            .stream().map(ResumeVersionResponse::from).toList();
    }

    public ResumeDocument downloadResume(Long userId, Long id) {
        // tenant-scoped: another user's resume id returns 404, never bytes
        return resumeRepo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Resume not found"));
    }

    public CalendarResponse calendar(Long userId, String month) {
        YearMonth ym = YearMonth.parse(month); // expects "2026-12"
        ZoneId zone = ZoneId.of("America/Chicago");
        Instant from = ym.atDay(1).atStartOfDay(zone).toInstant();
        Instant to = ym.plusMonths(1).atDay(1).atStartOfDay(zone).toInstant();

        List<CalendarDay> days = jobApplicationRepository
                .countByDay(userId, from, to)
                .stream()
                .map(row -> new CalendarDay(
                        row[0].toString(),
                        ((Number) row[1]).longValue()))
                .toList();

        long monthCount = days.stream()
                .mapToLong(CalendarDay::count)
                .sum();

        return new CalendarResponse(monthCount, days);
    }

    @Transactional
    public ProfileResponse uploadResume(Long userId, MultipartFile file,
                                        String usStatus, boolean replaceProfile) {
        if (usStatus == null || !usStatus.matches("[A-Z0-9_]{2,60}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "usStatus must be UPPER_SNAKE_CASE");
        }

        if (file == null || file.isEmpty() || file.getSize() > 5 * 1024 * 1024)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
        
                "Resume must be 1 byte to 5 MB");
        String name = file.getOriginalFilename() == null
            ? "resume" : file.getOriginalFilename();

        if (!name.toLowerCase().matches(".*\\.(pdf|docx)$"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "PDF or DOCX only");

        byte[] bytes;

        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Could not read uploaded file");
        }
        String sha;

        try {
            sha = HexFormat.of().formatHex(
                MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }

        int nextVersion = resumeRepo
            .findFirstByUserIdOrderByVersionDesc(userId)
            .map(r -> r.getVersion() + 1).orElse(1);

        resumeRepo.clearCurrent(userId);

        ResumeDocument doc = ResumeDocument.builder()
            .userId(userId).version(nextVersion).originalName(name)
            .contentType(file.getContentType() == null
                ? "application/octet-stream" : file.getContentType())
            .sizeBytes(file.getSize()).sha256(sha).fileBytes(bytes)
            .current(true).createdAt(Instant.now())
            .build();
    
        resumeRepo.save(doc);

        // Re-upload must NOT overwrite a confirmed profile.
        CandidateProfile profile = profileRepo.findByUserId(userId)
            .orElseGet(CandidateProfile::new);

        if (!profile.isProfileConfirmed() || replaceProfile) {
        try {

             String extractedText = extractor.extract(bytes, name);
            var parsed = parser.parse(extractedText);

            if (parsed.fullName() != null)
                profile.setFullName(parsed.fullName());

            if (parsed.city() != null)
                profile.setCity(parsed.city());

            if (parsed.email() != null)
                profile.setEmail(parsed.email());

            if (parsed.phone() != null)
                profile.setPhone(parsed.phone());

            if (parsed.linkedinUrl() != null)
                profile.setLinkedinUrl(parsed.linkedinUrl());

            if (parsed.state() != null)
                profile.setState(parsed.state());

            if (parsed.zip() != null)
                profile.setZip(parsed.zip());

            if (parsed.skills() != null && !parsed.skills().isEmpty())
                profile.setSkillsJson(mapper.writeValueAsString(parsed.skills()));

            if (parsed.educationLines() != null && !parsed.educationLines().isEmpty())
                profile.setEducationJson(mapper.writeValueAsString(parsed.educationLines()));

            if (parsed.experienceLines() != null && !parsed.experienceLines().isEmpty())
                profile.setExperienceJson(mapper.writeValueAsString(parsed.experienceLines()));

            JsonNode p = llmService.parseResume(extractedText);
            if (hasText(p, "fullName"))
                profile.setFullName(p.get("fullName").asText().trim());

            if (hasText(p, "email"))
                profile.setEmail(p.get("email").asText().trim());

            if (hasText(p, "phone"))
                profile.setPhone(p.get("phone").asText().trim());

            if (hasText(p, "city"))
                profile.setCity(p.get("city").asText().trim());
            if (hasText(p, "state"))
                profile.setState(p.get("state").asText().trim());

            if (hasText(p, "zip"))
                profile.setZip(p.get("zip").asText().trim());

            if (hasText(p, "linkedin")) 
                profile.setLinkedinUrl(p.get("linkedin").asText().trim());

            JsonNode skills = p.path("skills");
            if (skills.isArray() && !skills.isEmpty()) {
                var arr = mapper.createArrayNode();
                for (JsonNode s : skills) {
                    String n = s.isTextual() ? s.asText().trim() : s.path("name").asText().trim();

                    if (!n.isBlank()) 
                        arr.addObject().put("name", n);
                }
                if (!arr.isEmpty()) profile.setSkillsJson(mapper.writeValueAsString(arr));
            }

            if (p.path("experience").isArray() && !p.path("experience").isEmpty())
                profile.setExperienceJson(p.path("experience").toString());

            if (p.path("education").isArray() && !p.path("education").isEmpty())
                profile.setEducationJson(p.path("education").toString());
    
        } catch (Exception e) {
            // No key / API down / bad JSON: deterministic parse above stands.
            System.out.println("LLM parse skipped: " + e.getMessage());
        }
            profile.setProfileConfirmed(false); // user reviews, then confirms
        }
        if (profile.getId() == null) {
            profile.setUserId(userId);
            profile.setProfileConfirmed(false);
            profile.setCreatedAt(Instant.now());
        }
        profile.setUsStatus(usStatus);
        profile.setUpdatedAt(Instant.now());
        profileRepo.save(profile);
        return ProfileResponse.from(profile, doc);
    }

    private boolean hasText(JsonNode p, String field) {
        return p.hasNonNull(field) && !p.get(field).asText().isBlank();
    }
}