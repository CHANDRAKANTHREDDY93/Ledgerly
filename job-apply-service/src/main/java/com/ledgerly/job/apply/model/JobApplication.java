package com.ledgerly.job.apply.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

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

    @Column(name = "gate_status", length = 20)
    private String gateStatus;

    @Column(name = "gate_reason", columnDefinition = "text")
    private String gateReason;

    @Builder.Default
    @Column(name = "match_score")
    private Integer matchScore = 0;

    @Enumerated(EnumType.STRING)
    private JobStatus status;

    @Column(name = "approved_at")
    private Instant approvedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "answer_packet", columnDefinition = "jsonb")
    private String answerPacket;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition="jsonb")
    private String tailoredJson;

    @Column(name = "location", length = 255)
    private String location;

    @Column(name = "job_country", length = 2)
    private String jobCountry;

    private String jdText;

    private Instant appliedAt;

    private String notes;
    
    private Instant createdAt;

    private Instant tailoredAt;

    @PrePersist
    public void prePersist() {
        if (this.matchScore == null) {
            this.matchScore = 0;
        }
    }
}