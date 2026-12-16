ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS provider_id   VARCHAR(255);
CREATE UNIQUE INDEX IF NOT EXISTS ux_users_provider
    ON users (auth_provider, provider_id)
    WHERE auth_provider IS NOT NULL;