package users_repository_postgres

import (
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"database/sql"
	"errors"
)

func (r *UsersRepository) GetUserByID(
	ctx context.Context,
	id int,
) (domain.User, error) {

	query := `
	SELECT
		id,
		email,
		password_hash
	FROM "user"
	WHERE id = $1;
	`

	var user domain.User

	err := r.db.QueryRowContext(
		ctx,
		query,
		id,
	).Scan(
		&user.ID,
		&user.Email,
		&user.PasswordHash,
	)

	if errors.Is(err, sql.ErrNoRows) {
		return domain.User{}, app_errors.ErrNotFound
	}

	if err != nil {
		return domain.User{}, err
	}

	return user, nil
}

func (r *UsersRepository) GetUserByEmail(
	ctx context.Context,
	email string,
) (domain.User, error) {

	query := `
	SELECT
		id,
		email,
		password_hash
	FROM "user"
	WHERE email = $1;
	`

	var user domain.User

	err := r.db.QueryRowContext(
		ctx,
		query,
		email,
	).Scan(
		&user.ID,
		&user.Email,
		&user.PasswordHash,
	)

	if errors.Is(err, sql.ErrNoRows) {
		return domain.User{}, app_errors.ErrNotFound
	}

	if err != nil {
		return domain.User{}, err
	}

	return user, nil
}
