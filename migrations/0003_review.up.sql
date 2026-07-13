CREATE TABLE review (
    id BIGSERIAL PRIMARY KEY,
    repository_id BIGINT NOT NULL,
    patch_hash TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(repository_id, patch_hash)
);

CREATE TABLE review_comment (
    id BIGSERIAL PRIMARY KEY,
    review_id BIGINT NOT NULL REFERENCES review(id) ON DELETE CASCADE,
    author_id BIGINT NOT NULL REFERENCES "user"(id),
    hunk_index INTEGER NOT NULL,
    line_index INTEGER NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);