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
@Table(name = "candidate_profile")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CandidateProfile {

    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    @Column(name="user_id", nullable=false, unique=true)
    private Long userId;

    private String fullName;

    private String email;

    private String phone;

    private String city;

    private String state; 

    private String zip;

    private String linkedinUrl;

    @Column(name="us_status")
    private String usStatus;

    @Column(name="min_salary")
    private Integer minSalary;

    @Column(name="blocked_companies", columnDefinition = "text")
    private String blockedCompanies;

    @Column(name="auto_apply", nullable=false)
    private boolean autoApply;

    @Column(name="match_threshold", nullable=false)
    private int matchThreshold = 60;

    @Column(name="profile_confirmed")
    private boolean profileConfirmed;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition="jsonb")
    private String educationJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition="jsonb")
    private String experienceJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition="jsonb")
    private String skillsJson;

    @Column(name = "country", nullable = false)
    private String country = "US";

    @Column(name = "notice_period")
    private String noticePeriod;

    @Column(name = "accepted_locations", columnDefinition = "text")
    private String acceptedLocations;

    @Column(name="eeo_gender", columnDefinition = "text", length = 40)
    private String eeoGender;

    @Column(name="eeo_race", columnDefinition = "text", length = 60)
    private String eeoRace;

    @Column(name="eeo_veteran", columnDefinition = "text", length = 40)
    private String eeoVeteran;

    @Column(name="eeo_disability", columnDefinition = "text", length = 40)
    private String eeoDisability;

    private Instant createdAt;

    private Instant updatedAt;
}