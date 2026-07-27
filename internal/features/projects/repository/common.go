package projects_repository

import (
	"context"
	"database/sql"
	"strings"

	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
)

const postgresUniqueViolationCode = "23505"

func (pr *ProjectsRepository) SaveRepository(ctx context.Context, rep domain.Repository) (domain.Repository, error) {
	query := `
        INSERT INTO repository (url, owner_id, cache_name, status)
        VALUES ($1, $2, $3, $4)
        RETURNING id
    `

	err := pr.db.QueryRowContext(
		ctx,
		query,
		rep.URL,
		rep.OwnerID,
		rep.CacheName,
		"ready",
	).Scan(&rep.ID)

	if err != nil {
		if strings.Contains(err.Error(), "duplicate") {
			return domain.Repository{}, app_errors.NewConflict("repository with this url already exists")
		}
		return domain.Repository{}, err
	}

	return rep, nil
}

func (pr *ProjectsRepository) GetRepositoryByID(ctx context.Context, repositoryID int64) (domain.Repository, error) {
	query := `
		SELECT id, url, owner_id, cache_name, status
		FROM repository
		WHERE id = $1
	`

	var repo domain.Repository
	err := pr.db.QueryRowContext(ctx, query, repositoryID).Scan(
		&repo.ID,
		&repo.URL,
		&repo.OwnerID,
		&repo.CacheName,
		&repo.Status,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return domain.Repository{}, app_errors.NewNotFound("repository not found")
		}
		return domain.Repository{}, err
	}

	return repo, nil
}

func (pr *ProjectsRepository) GetRepositoriesByOwnerID(ctx context.Context, ownerID int64) ([]domain.Repository, error) {
	query := `
        SELECT id, url, owner_id, cache_name, status
        FROM repository
        WHERE owner_id = $1
        ORDER BY id
    `

	rows, err := pr.db.QueryContext(ctx, query, ownerID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var repositories []domain.Repository
	for rows.Next() {
		var repo domain.Repository
		err := rows.Scan(&repo.ID, &repo.URL, &repo.OwnerID, &repo.CacheName, &repo.Status)
		if err != nil {
			return nil, err
		}
		repositories = append(repositories, repo)
	}

	return repositories, rows.Err()
}

func (pr *ProjectsRepository) GetAccessibleRepositories(ctx context.Context, userID int64) ([]domain.RepositoryWithAccess, error) {
	query := `
        SELECT 
            r.id, r.url, r.owner_id, r.cache_name, r.status, ra.access_level AS access_level
        FROM repository r
        INNER JOIN repository_access ra ON r.id = ra.repository_id AND ra.user_id = $1
        WHERE r.owner_id = $1 OR ra.user_id = $1
        ORDER BY r.id
    `

	rows, err := pr.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var repositories []domain.RepositoryWithAccess
	for rows.Next() {
		var repo domain.RepositoryWithAccess
		err := rows.Scan(
			&repo.ID,
			&repo.URL,
			&repo.OwnerID,
			&repo.CacheName,
			&repo.Status,
			&repo.AccessLevel,
		)
		if err != nil {
			return nil, err
		}
		repositories = append(repositories, repo)
	}

	return repositories, rows.Err()
}

func (pr *ProjectsRepository) GetAllRepositories(ctx context.Context) ([]domain.Repository, error) {
	query := `
        SELECT id, url, owner_id, cache_name, status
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
		err := rows.Scan(&repo.ID, &repo.URL, &repo.OwnerID, &repo.CacheName, &repo.Status)
		if err != nil {
			return nil, err
		}
		repositories = append(repositories, repo)
	}

	return repositories, rows.Err()
}

func (pr *ProjectsRepository) ChangeRepositoryAccess(ctx context.Context, req domain.ChangeRepositoryAccessRequest) error {
	var isOwner bool
	err := pr.db.QueryRowContext(ctx,
		"SELECT EXISTS(SELECT 1 FROM repository WHERE id = $1 AND owner_id = $2)",
		req.RepositoryID, req.UserID,
	).Scan(&isOwner)
	if err != nil {
		return err
	}
	if isOwner {
		return app_errors.NewBadRequest("cannot change owner's access level")
	}

	query := `
        INSERT INTO repository_access (repository_id, user_id, access_level)
        VALUES ($1, $2, $3)
        ON CONFLICT (repository_id, user_id) 
        DO UPDATE SET access_level = EXCLUDED.access_level
    `

	_, err = pr.db.ExecContext(ctx, query, req.RepositoryID, req.UserID, req.AccessLevel)
	return err
}

func (pr *ProjectsRepository) DeleteRepositoryAccess(ctx context.Context, repositoryID, userID int64) error {
	var isOwner bool
	err := pr.db.QueryRowContext(ctx,
		"SELECT EXISTS(SELECT 1 FROM repository WHERE id = $1 AND owner_id = $2)",
		repositoryID, userID,
	).Scan(&isOwner)
	if err != nil {
		return err
	}
	if isOwner {
		return app_errors.NewBadRequest("cannot remove owner's access")
	}

	query := `DELETE FROM repository_access WHERE repository_id = $1 AND user_id = $2`
	_, err = pr.db.ExecContext(ctx, query, repositoryID, userID)
	return err
}

func (pr *ProjectsRepository) GetRepositoryUsers(ctx context.Context, repositoryID int64) ([]domain.GetRepositoryUsersResponse, error) {
	query := `
	SELECT u.id, u.email, ra.access_level 
	FROM "repository_access" ra
	JOIN "user" u ON ra.user_id = u.id 
	WHERE ra.repository_id = $1
	`

	var users []domain.GetRepositoryUsersResponse
	rows, err := pr.db.QueryContext(ctx, query, repositoryID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var user domain.GetRepositoryUsersResponse
		err := rows.Scan(&user.UserID, &user.Email, &user.AccessLevel)
		if err != nil {
			return nil, err
		}

		users = append(users, user)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return users, nil
}
