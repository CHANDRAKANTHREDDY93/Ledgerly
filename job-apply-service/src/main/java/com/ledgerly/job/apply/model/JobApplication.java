package com.ledgerly.job.apply.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

@Entity
@Table(name = "job_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobApplication {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    private String company;

    private String title;

    private String url;

    private String source;

    @Column(name = "resume_document_id")
    private Long resumeDocumentId;

    @Column(name = "resume_version")
    private Integer resumeVersion;

    @Column(name = "resume_name")
    private String resumeName;

    @Enumerated(EnumType.STRING)
    private JobStatus status;

    private Instant appliedAt;

    private String notes;
    
    private Instant createdAt;
}