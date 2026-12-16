UPDATE job_applications SET match_score = 0 WHERE match_score IS NULL;
ALTER TABLE job_applications ALTER COLUMN match_score SET DEFAULT 0;
ALTER TABLE job_applications ALTER COLUMN match_score SET NOT NULL;