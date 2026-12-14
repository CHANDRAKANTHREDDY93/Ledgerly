-- Idempotent: safe to re-run, creates only missing databases
SELECT 'CREATE DATABASE ledgerly_accounts' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ledgerly_accounts')\gexec
SELECT 'CREATE DATABASE ledgerly_transactions' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ledgerly_transactions')\gexec
SELECT 'CREATE DATABASE ledgerly_ledger' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ledgerly_ledger')\gexec
SELECT 'CREATE DATABASE ledgerly_jobs' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ledgerly_jobs')\gexec
SELECT 'CREATE DATABASE ledgerly_ai' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ledgerly_ai')\gexec