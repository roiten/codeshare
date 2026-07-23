package users_repository_postgres

import (
	"codeshare/internal/app/domain"
	"context"
)

func (r *UsersRepository) UpdatePassword(
	ctx context.Context,
	id int64,
	passwordHash string,
) error {

	query := `
	UPDATE user
	SET password_hash = $1
	WHERE id = $2;
	`

	_, err := r.db.ExecContext(
		ctx,
		query,
		passwordHash,
		id,
	)

	return err
}

func (r *UsersRepository) UpdateEmail(
	ctx context.Context,
	id int64,
	email string,
) (domain.User, error) {

	query := `
	UPDATE "user"
	SET email = $1
	WHERE id = $2;
	`

	_, err := r.db.ExecContext(
		ctx,
		query,
		email,
		id,
	)
	if err != nil {
		return domain.User{}, err
	}

	return r.GetUserByID(ctx, id)
}
