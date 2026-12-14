package com.ledgerly.job.apply.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

import com.ledgerly.job.apply.model.JobStatus;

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
    private Long userId;
    private String company;
    private String title;
    private String url;
    private String source;
    @Enumerated(EnumType.STRING)
    private JobStatus status;
    private Instant appliedAt;
    private String notes;
    private Instant createdAt;
}