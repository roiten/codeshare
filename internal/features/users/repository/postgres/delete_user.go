package users_repository_postgres

import "context"

func (r *UsersRepository) DeleteUser(
	ctx context.Context,
	id int,
) error {

	_, err := r.db.ExecContext(
		ctx,
		`DELETE FROM users WHERE id = $1`,
		id,
	)

	return err
}
