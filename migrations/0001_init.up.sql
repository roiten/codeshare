CREATE TABLE users (
	id BIGSERIAL PRIMARY KEY,
	nickname VARCHAR(30) NOT NULL,
	email VARCHAR(255) UNIQUE,
	password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE review_requests (
    id BIGSERIAL PRIMARY KEY,

    author_id BIGINT NOT NULL,

    title VARCHAR(255) NOT NULL,
    project_name VARCHAR(255),

    code_before TEXT NOT NULL,
    code_after TEXT,

    public_slug VARCHAR(64) NOT NULL UNIQUE,

    status VARCHAR(32) NOT NULL DEFAULT 'pending',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_review_author
        FOREIGN KEY (author_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);