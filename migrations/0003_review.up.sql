CREATE TABLE review_request (
    "id" BIGSERIAL PRIMARY KEY,
    "title"  VARCHAR(120),
    "repository_id" BIGINT NOT NULL,
    "assigned_user_id" BIGINT,
    "author_id" BIGINT,
    "pijul_channel"  VARCHAR(100) NOT NULL,
    "created_at"  TIMESTAMP NOT NULL DEFAULT NOW(),
    "status" VARCHAR(15) NOT NULL DEFAULT 'open',
    FOREIGN KEY (assigned_user_id) REFERENCES "user"(id),
    FOREIGN KEY (author_id) REFERENCES "user"(id)
);

CREATE TABLE review_patch (
    id BIGSERIAL PRIMARY KEY,
    patch_hash TEXT NOT NULL,
    review_request_id BIGINT REFERENCES review_request(id) ON DELETE CASCADE,
    UNIQUE(patch_hash, review_request_id)
);

CREATE TABLE review_comment (
    id BIGSERIAL PRIMARY KEY,
    review_patch_id BIGINT NOT NULL REFERENCES review_patch(id) ON DELETE CASCADE,
    author_id BIGINT NOT NULL REFERENCES "user"(id),
    from_line INTEGER NOT NULL,
    to_line INTEGER NOT NULL,
    from_char INTEGER NOT NULL,
    to_char INTEGER NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);