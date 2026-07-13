package patches_repository

import (
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"database/sql"
	"errors"
)

func (pr *Repository) GetRepositoryByID(ctx context.Context, id int64) (domain.Repository, error) {
	query := `
		SELECT id, url, cache_name, owner_name
		FROM repository
		WHERE id = $1
	`

	var repo domain.Repository
	err := pr.db.QueryRowContext(ctx, query, id).Scan(
		&repo.ID,
		&repo.URL,
		&repo.CacheName,
		&repo.OwnerName,
	)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return domain.Repository{}, app_errors.ErrNotFound
		}
		return domain.Repository{}, err
	}

	return repo, nil
}
