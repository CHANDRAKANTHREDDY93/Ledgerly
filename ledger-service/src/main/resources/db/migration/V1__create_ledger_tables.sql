CREATE TABLE journal_transaction (
  id UUID PRIMARY KEY,
  user_id BIGINT NOT NULL,
  transfer_id BIGINT NOT NULL UNIQUE,
  idempotency_key VARCHAR(100) UNIQUE NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE ledger_entry (
  id BIGSERIAL PRIMARY KEY,
  transaction_id UUID NOT NULL REFERENCES journal_transaction(id),
  user_id BIGINT NOT NULL,
  account_id BIGINT NOT NULL,
  direction VARCHAR(6) NOT NULL CHECK (direction IN ('DEBIT','CREDIT')),
  amount NUMERIC(19,4) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (transaction_id, direction)
);
CREATE INDEX idx_ledger_entry_account ON ledger_entry(account_id, created_at DESC);
CREATE INDEX idx_ledger_entry_user ON ledger_entry(user_id, created_at DESC);