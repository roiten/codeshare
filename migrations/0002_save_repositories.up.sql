CREATE TABLE repository (
    id BIGSERIAL PRIMARY KEY,
    url VARCHAR(300) NOT NULL,
    owner_name VARCHAR(50) NOT NULL,
    cache_name VARCHAR(50) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'loading',
    UNIQUE (owner_name, cache_name)
);