package com.ledgerly.job.apply.repository;

import com.ledgerly.job.apply.model.ApplyJob;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface ApplyJobRepository extends JpaRepository<ApplyJob,Long> {

    boolean existsByApplicationIdAndStatusIn(Long applicationId, Collection<String> statuses);
    Optional<ApplyJob> findByIdAndUserId(Long id, Long userId);

}
