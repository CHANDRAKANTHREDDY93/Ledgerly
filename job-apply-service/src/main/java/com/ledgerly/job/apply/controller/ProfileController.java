package com.ledgerly.job.apply.controller;
import com.ledgerly.job.apply.dto.*;
import com.ledgerly.job.apply.model.ResumeDocument;
import com.ledgerly.job.apply.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping("/profile") public ProfileResponse get(
        @RequestHeader("X-User-Id") Long userId) {

        return profileService.get(userId);
    }

    @PutMapping("/profile") public ProfileResponse save(
        @RequestHeader("X-User-Id")
        Long userId, @RequestBody ProfileRequest request) {

        return profileService.save(userId, request);
    }

    @PostMapping(value="/profile/resume",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileResponse upload(
        @RequestHeader("X-User-Id")
        Long userId,@RequestPart("file") MultipartFile file,
        @RequestPart("usStatus") String usStatus,
        @RequestParam(defaultValue = "true") boolean replaceProfile
    ) {

        return profileService.uploadResume(userId,file,usStatus, replaceProfile);
    }

    @GetMapping("/profile/resume")
    public List<ResumeVersionResponse> listResumes(
            @RequestHeader("X-User-Id") Long userId) {
        return profileService.listResumes(userId);
    }

    @GetMapping("/profile/resume/{id}/download")
    public ResponseEntity<byte[]> downloadResume(
            @RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
        ResumeDocument d = profileService.downloadResume(userId, id);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"" + d.getOriginalName() + "\"")
            .contentType(MediaType.parseMediaType(d.getContentType()))
            .body(d.getFileBytes());
    }

    @GetMapping("/calendar")
    public CalendarResponse calendar(@RequestHeader("X-User-Id") Long userId,
                                    @RequestParam String month) {
        return profileService.calendar(userId, month);
    }
}

