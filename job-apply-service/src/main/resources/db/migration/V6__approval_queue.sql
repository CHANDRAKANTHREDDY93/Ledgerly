ALTER TABLE job_applications ADD COLUMN approved_at TIMESTAMPTZ;
ALTER TABLE job_applications ADD COLUMN answer_packet JSONB;