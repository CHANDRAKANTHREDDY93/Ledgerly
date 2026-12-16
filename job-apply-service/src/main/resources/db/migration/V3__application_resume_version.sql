ALTER TABLE job_applications
    ADD COLUMN resume_document_id BIGINT,
    ADD COLUMN resume_version INT,
    ADD COLUMN resume_name VARCHAR(255);