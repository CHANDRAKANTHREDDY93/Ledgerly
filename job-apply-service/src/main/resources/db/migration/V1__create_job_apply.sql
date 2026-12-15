CREATE TABLE job_profiles (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  headline VARCHAR(255),
  skills TEXT,
  locations TEXT,
  salary_min INT,
  needs_sponsorship BOOLEAN DEFAULT TRUE,
  excluded_companies TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE job_applications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  company VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  url TEXT,
  source VARCHAR(50),
  status VARCHAR(30) DEFAULT 'SAVED',
  applied_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
