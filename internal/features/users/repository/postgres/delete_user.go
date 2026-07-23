package users_repository_postgres

import "context"

func (r *UsersRepository) DeleteUser(
	ctx context.Context,
	id int64,
) error {

	_, err := r.db.ExecContext(
		ctx,
		`DELETE FROM "user" WHERE id = $1`,
		id,
	)

	return err
}
