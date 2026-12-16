ALTER TABLE candidate_profile ADD COLUMN min_salary INTEGER;
ALTER TABLE candidate_profile ADD COLUMN blocked_companies TEXT;
ALTER TABLE candidate_profile ADD COLUMN auto_apply BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE candidate_profile ADD COLUMN match_threshold INTEGER NOT NULL DEFAULT 60;

ALTER TABLE job_applications ADD COLUMN gate_status VARCHAR(20);
ALTER TABLE job_applications ADD COLUMN gate_reason TEXT;
ALTER TABLE job_applications ADD COLUMN match_score INTEGER;