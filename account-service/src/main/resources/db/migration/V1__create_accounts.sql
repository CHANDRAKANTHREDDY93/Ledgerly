CREATE TABLE accounts(
    id                  BIGSERIAL       PRIMARY KEY,
    user_id             BIGINT          NOT NULL,
    name                VARCHAR(100)    NOT NULL,
    type                VARCHAR(20)    NOT NULL,
    balance             NUMERIC(19, 2)  NOT NULL,
    currency            VARCHAR(3)      NOT NULL DEFAULT 'USD',
    last4               VARCHAR(4),
    version             BIGINT          NOT NULL DEFAULT 0,
    created_at          TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at           TIMESTAMP       NOT NULL DEFAULT now()
);

CREATE INDEX idx_account_user_id ON accounts(user_id);