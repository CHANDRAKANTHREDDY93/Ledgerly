package com.ledgerly.job.apply.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import com.ledgerly.job.apply.model.CandidateProfile;

public interface CandidateProfileRepository extends JpaRepository<CandidateProfile,Long>{
    Optional<CandidateProfile> findByUserId(Long userId);
}