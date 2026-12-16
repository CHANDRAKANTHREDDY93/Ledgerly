package com.ledgerly.job.apply.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.util.List;

import com.ledgerly.job.apply.model.ResumeDocument;

public interface  ResumeDocumentRepository extends JpaRepository<ResumeDocument, Long> {
    Optional<ResumeDocument> findFirstByUserIdOrderByVersionDesc(Long userId);

    Optional<ResumeDocument> findByIdAndUserId(Long id, Long userId);

    Optional<ResumeDocument> findByUserIdAndCurrentTrue(Long userId);

    List<ResumeDocument> findByUserIdOrderByVersionDesc(Long userId);
    
    @Modifying
    @Query("update ResumeDocument r set r.current = false where r.userId = :userId")
    void clearCurrent(@Param("userId") Long userId);
}
