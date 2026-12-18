-- V7: store the JD snapshot on each application (RawJob.jdText was
-- discarded in saveAll, so tailor/match-after-fetch had no input),
-- plus the tailored result so it is never paid for twice.
-- Old rows keep jd_text NULL; tailor returns 409 for them — re-fetch.
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS jd_text TEXT;
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS tailored_json JSONB;
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS tailored_at TIMESTAMPTZ;
