package com.ledgerly.job.apply.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.time.Instant;
import java.util.List;

import com.ledgerly.job.apply.model.JobApplication;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<JobApplication> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndCompanyIgnoreCaseAndTitleIgnoreCase(Long userId, String company, String title);

    @Query(value = """
        SELECT applied_at::date AS day, COUNT(*) AS cnt
        FROM job_applications
        WHERE user_id = :userId
          AND applied_at >= :from
          AND applied_at < :to
        GROUP BY 1
        ORDER BY 1
        """, nativeQuery = true)
        List<Object[]> countByDay(@Param("userId") Long userId,
                          @Param("from") Instant from,
                          @Param("to") Instant to);
}