package com.ledgerly.job.apply.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name="apply_jobs")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplyJob {

    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    @Column(name="application_id",nullable=false)
    private Long applicationId;

    @Column(name="user_id",nullable=false)
    private Long userId;

    @Builder.Default
    private String status="QUEUED";

    @Builder.Default
    private Integer attempts=0;

    @Column(name="screenshot_path")
    private String screenshotPath;

    @Column(name="confirmation_text",columnDefinition="text")
    private String confirmationText;

    @Column(columnDefinition="text")
    private String error;

    @Column(name="created_at")
    private Instant createdAt;

    @Column(name="updated_at")
    private Instant updatedAt;

    @PrePersist void prePersist(){
    createdAt=Instant.now();
    updatedAt=createdAt;
    }
    @PreUpdate void preUpdate(){
    updatedAt=Instant.now();
    }
}
