package com.ledgerly.job.apply.service;

import lombok.RequiredArgsConstructor;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import jakarta.transaction.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.ledgerly.job.apply.model.JobStatus;
import com.ledgerly.job.apply.model.ApplyJob;
import com.ledgerly.job.apply.model.CandidateProfile;
import com.ledgerly.job.apply.model.JobApplication;
import com.ledgerly.job.apply.dto.JobApplicationRequest;
import com.ledgerly.job.apply.dto.JobApplicationResponse;
import com.ledgerly.job.apply.repository.*;

@Service
@RequiredArgsConstructor
public class JobApplicationService {
    
    private final JobApplicationRepository repo;
    private final ResumeDocumentRepository resumeDocumentRepository;
    private final CandidateProfileRepository candidateProfileRepo;
    private final ApplyJobRepository applyJobRepo;
    private final GateService gateService;
    private final LlmService llmService;

    public List<JobApplicationResponse> list(Long userId) {
        return repo.findByUserIdOrderByCreatedAtDesc(userId)
                   .stream().map(JobApplicationResponse::from).toList();
    }

    @Transactional
    public JobApplicationResponse create(Long userId, JobApplicationRequest req) {
        if (repo.existsByUserIdAndCompanyIgnoreCaseAndTitleIgnoreCase(
                userId, req.company(), req.title()))
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Already tracked this application");
        JobStatus status = req.status() != null ? req.status() : JobStatus.SAVED;

        var doc = resumeDocumentRepository.findByUserIdAndCurrentTrue(userId).orElse(null);

        JobApplication app = JobApplication.builder()
                                .userId(userId).company(req.company()).title(req.title())
                                .url(req.url()).source(req.source()).status(status)
                                .appliedAt(status == JobStatus.APPLIED ? Instant.now() : null)
                                .notes(req.notes()).createdAt(Instant.now())
                                .resumeDocumentId(doc != null ? doc.getId() : null)
                                .resumeVersion(doc != null ? doc.getVersion() : null)
                                .resumeName(doc != null ? doc.getOriginalName() : null)
                                .build();

        var profile = candidateProfileRepo.findByUserId(userId).orElse(null);
        if (profile != null) {
            var result = gateService.evaluate(profile, req.company(), null, null, null, false, null);
            gateService.applyTo(app, result, null);
        }
        JobApplication saved = repo.save(app);

        return JobApplicationResponse.from(saved);
    }

    @Transactional
    public JobApplicationResponse updateStatus(Long userId, Long id,
                                               JobStatus status) {
        JobApplication job = repo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND));
        job.setStatus(status);
        if (status == JobStatus.APPLIED && job.getAppliedAt() == null)
            job.setAppliedAt(Instant.now());
        return JobApplicationResponse.from(repo.save(job));
    }

    @Transactional
    public JobApplicationResponse approve(Long userId, Long id) {
        JobApplication job = repo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (job.getStatus() != JobStatus.PENDING_APPROVAL)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Not pending approval");
        var profile = candidateProfileRepo.findByUserId(userId).orElse(null);
        job.setStatus(JobStatus.APPROVED);
        job.setApprovedAt(Instant.now());
        job.setAnswerPacket(answerPacket(profile, job));
        return JobApplicationResponse.from(repo.save(job));
    }

    @Transactional
    public JobApplicationResponse reject(Long userId, Long id) {
        JobApplication job = repo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (job.getStatus() != JobStatus.PENDING_APPROVAL)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Not pending approval");
        job.setStatus(JobStatus.REJECTED_BY_USER);
        return JobApplicationResponse.from(repo.save(job));
    }

    @Transactional
    public Map<String,Object> queueApply(Long userId,Long id){
        var job = repo.findByIdAndUserId(id,userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));

        if (job.getStatus()!=JobStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Not approved");
        }

        if (applyJobRepo.existsByApplicationIdAndStatusIn(id,List.of("QUEUED","RUNNING"))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Already queued");
        }

        var aj = applyJobRepo.save(ApplyJob.builder().applicationId(id).userId(userId).build());
        job.setStatus(JobStatus.APPLY_QUEUED); repo.save(job);

        return Map.of("id",aj.getId(),"applicationId",id,"status",aj.getStatus());
    }

    public Map<String,Object> getApplyJob(Long userId, Long id) {
        var aj=applyJobRepo.findByIdAndUserId(id,userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));

        return Map.of("id",aj.getId(),"applicationId",aj.getApplicationId(),"status",aj.getStatus());
    }

    public Object formAnswers(Long userId, Long id, String questions) {
        JobApplication job = repo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        try {
            return llmService.formAnswers(
                job.getAnswerPacket() == null ? "{}" : job.getAnswerPacket(),
                questions);
        } catch (Exception e) {
            System.out.println("Error Log = " + e);
            e.printStackTrace();
            return java.util.List.of();
        }
    }

    private String answerPacket(CandidateProfile p, JobApplication job) {
        if (p == null) 
            return "{}";

        var packet = new java.util.LinkedHashMap<String, Object>();
        packet.put("fullName", p.getFullName());
        packet.put("email", p.getEmail());
        packet.put("phone", p.getPhone());
        packet.put("city", p.getCity());
        packet.put("state", p.getState());
        packet.put("zip", p.getZip());
        packet.put("linkedinUrl", p.getLinkedinUrl());
        packet.put("usStatus", p.getUsStatus());
        packet.put("country", p.getCountry());
        packet.put("noticePeriod", p.getNoticePeriod());
        packet.put("acceptedLocations", p.getAcceptedLocations());
        packet.put("skillsJson", p.getSkillsJson());
        packet.put("experienceJson", p.getExperienceJson());
        packet.put("resumeVersion", job.getResumeVersion());
        packet.put("resumeName", job.getResumeName());
        packet.put("eeoGender", p.getEeoGender());
        packet.put("eeoRace", p.getEeoRace());
        packet.put("eeoDisability", p.getEeoDisability());
        packet.put("eeoVeteran", p.getEeoVeteran());

        try {
            return new com.fasterxml.jackson.databind.ObjectMapper()
                .writeValueAsString(packet);
        } catch (Exception e) {
            return "{}";
        }
    }
}