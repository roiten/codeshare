package users_repository_postgres

import (
	"codeshare/internal/app/domain"
	"context"
)

func (r *UsersRepository) UpdateUser(
	ctx context.Context,
	user domain.User,
) (domain.User, error) {

	query := `
	UPDATE users
	SET
		nickname = $1,
		email = $2
	WHERE id = $3;
	`

	_, err := r.db.ExecContext(
		ctx,
		query,
		user.Nickname,
		user.Email,
		user.ID,
	)

	if err != nil {
		return domain.User{}, err
	}

	return r.GetUserByID(ctx, user.ID)
}
