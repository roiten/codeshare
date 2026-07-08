package users_repository_postgres

import (
	"codeshare/internal/app/domain"
	"context"
)

func (r *UsersRepository) CreateUser(
	ctx context.Context,
	user domain.User,
) (domain.User, error) {

	query := `
	INSERT INTO users (
		nickname,
		email,
		password_hash
	)
	VALUES ($1, $2, $3)
	RETURNING id;
	`

	err := r.db.QueryRowContext(
		ctx,
		query,
		user.Nickname,
		user.Email,
		"",
	).Scan(&user.ID)

	if err != nil {
		return domain.User{}, err
	}

	return user, nil
}
