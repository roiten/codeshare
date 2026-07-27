CREATE TABLE repository (
    id BIGSERIAL PRIMARY KEY,
    url VARCHAR(300) NOT NULL,
    owner_id BIGINT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    cache_name VARCHAR(50) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'loading',
    UNIQUE (owner_id, cache_name)
);