CREATE TABLE transaction_records (
    id                  		BIGSERIAL       PRIMARY KEY,
    user_id             		BIGINT          NOT NULL,
    from_account_id            	BIGINT		    NOT NULL,
    to_account_id               BIGINT	 		NOT NULL,
    amount             			NUMERIC(19, 2)  NOT NULL,
    memo            			VARCHAR(255),
	category               		VARCHAR(50),
    status             			VARCHAR(20)     NOT NULL,
    idempotency_key         	VARCHAR(100)    NOT NULL,
    created_at           		TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT					uq_idempotency 	UNIQUE (user_id, idempotency_key)
);

CREATE INDEX idx_txn_user_created ON transaction_records(user_id, created_at DESC);