package users_repository_postgres

import (
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"errors"

	"github.com/lib/pq"
)

const postgresUniqueViolationCode = "23505"

func (r *UsersRepository) CreateUser(
	ctx context.Context,
	user domain.User,
) (domain.User, error) {

	query := `
	INSERT INTO "user" (
		email,
		password_hash
	)
	VALUES ($1, $2)
	RETURNING id;
	`

	err := r.db.QueryRowContext(
		ctx,
		query,
		user.Email,
		user.PasswordHash,
	).Scan(&user.ID)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && string(pqErr.Code) == postgresUniqueViolationCode {
			return domain.User{}, app_errors.NewConflict("user with this email already exists")
		}

		return domain.User{}, err
	}

	return user, nil
}
