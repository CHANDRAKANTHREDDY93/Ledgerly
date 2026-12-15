CREATE TABLE candidate_profile (
    id                BIGSERIAL PRIMARY KEY,
    user_id           BIGINT NOT NULL UNIQUE,
    full_name         VARCHAR(255),
    email             VARCHAR(255),
    phone             VARCHAR(50),
    city              VARCHAR(100),
    state             VARCHAR(100),
    zip               VARCHAR(20),
    linkedin_url      VARCHAR(500),
    us_status         VARCHAR(20),
    profile_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    education_json    JSONB,
    experience_json   JSONB,
    skills_json       JSONB,
    created_at        TIMESTAMPTZ,
    updated_at        TIMESTAMPTZ
);
CREATE TABLE resume_document (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL,
    version       INT NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    content_type  VARCHAR(100) NOT NULL,
    size_bytes    BIGINT NOT NULL,
    sha256        VARCHAR(64) NOT NULL,
    file_bytes    BYTEA NOT NULL,
    is_current    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, version)
);