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
	id int64,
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

func (r *UsersRepository) GetUsersByEmail(
	ctx context.Context,
	email string,
) ([]domain.User, error) {

	query := `
	SELECT
		id,
		email,
		password_hash
	FROM "user"
	WHERE email LIKE $1 || '%';
	`

	rows, err := r.db.QueryContext(ctx, query, email)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []domain.User

	for rows.Next() {
		var user domain.User
		err := rows.Scan(
			&user.ID,
			&user.Email,
			&user.PasswordHash,
		)
		if err != nil {
			return nil, err
		}
		users = append(users, user)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	if len(users) == 0 {
		return nil, app_errors.ErrNotFound
	}

	return users, nil
}