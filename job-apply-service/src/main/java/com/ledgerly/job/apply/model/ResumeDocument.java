package com.ledgerly.job.apply.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "resume_document")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor @Builder
public class ResumeDocument {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false) private Long userId;
    private int version;

    private String originalName;

    private String contentType;

    private long sizeBytes;

    private String sha256;

    @Column(name = "file_bytes", columnDefinition = "bytea", nullable = false)
    private byte[] fileBytes;
    
    @Column(name = "is_current") private boolean current;
    private Instant createdAt;
}