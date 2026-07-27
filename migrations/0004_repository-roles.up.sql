CREATE TABLE repository_access (
    repository_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    access_level VARCHAR(20) CHECK (access_level IN ('reader', 'modifier', 'owner')) NOT NULL,
    PRIMARY KEY (repository_id, user_id),
    FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE,
    FOREIGN KEY (repository_id) REFERENCES repository(id) ON DELETE CASCADE
);