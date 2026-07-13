package projects_repository

import (
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"errors"

	"github.com/lib/pq"
)

const postgresUniqueViolationCode = "23505"

func (pr *ProjectsRepository) SaveRepository(ctx context.Context, rep domain.Repository) (domain.Repository, error) {
	query := `
	INSERT INTO repository (
		url,
		cache_name,
		owner_name
	)
	VALUES ($1, $2, $3)
	RETURNING id;
	`

	err := pr.db.QueryRowContext(
		ctx,
		query,
		rep.URL,
		rep.CacheName,
		rep.OwnerName,
	).Scan(&rep.ID)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && string(pqErr.Code) == postgresUniqueViolationCode {
			return domain.Repository{}, app_errors.NewConflict("repository with this url already exists")
		}

		return domain.Repository{}, err
	}

	return rep, nil
}

func (pr *ProjectsRepository) GetRepositories(ctx context.Context, owner string) ([]domain.Repository, error) {
	query := `
		SELECT id, url, cache_name, owner_name
		FROM repository
		WHERE owner_name = $1
	`

	rows, err := pr.db.QueryContext(ctx, query, owner)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var repositories []domain.Repository
	for rows.Next() {
		var repo domain.Repository
		err := rows.Scan(&repo.ID, &repo.URL, &repo.CacheName, &repo.OwnerName)
		if err != nil {
			return nil, err
		}
		repositories = append(repositories, repo)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return repositories, nil
}

func (pr *ProjectsRepository) GetAllRepositories(ctx context.Context) ([]domain.Repository, error) {
	query := `
		SELECT id, url, cache_name, owner_name
		FROM repository
		ORDER BY id
	`

	rows, err := pr.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var repositories []domain.Repository
	for rows.Next() {
		var repo domain.Repository
		err := rows.Scan(&repo.ID, &repo.URL, &repo.CacheName, &repo.OwnerName)
		if err != nil {
			return nil, err
		}
		repositories = append(repositories, repo)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return repositories, nil
}
