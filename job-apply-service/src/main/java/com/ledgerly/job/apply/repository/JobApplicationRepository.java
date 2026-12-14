package com.ledgerly.job.apply.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

import com.ledgerly.job.apply.model.JobApplication;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<JobApplication> findByIdAndUserId(Long id, Long userId);
    boolean existsByUserIdAndCompanyIgnoreCaseAndTitleIgnoreCase(
            Long userId, String company, String title);
}