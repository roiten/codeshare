package domain

import (
	app_errors "codeshare/internal/app/errors"
	"fmt"
)

type ChangePassword struct {
	ID          int64
	OldPassword string
	NewPassword string
}

func NewChangePassword(
	id int64,
	oldPassword string,
	newPassword string,
) ChangePassword {
	return ChangePassword{
		ID:          id,
		OldPassword: oldPassword,
		NewPassword: newPassword,
	}
}

func (c *ChangePassword) Validate() error {
	if c.ID == UninitID {
		return fmt.Errorf("invalid id: %w", app_errors.ErrInvalidArgument)
	}

	if len(c.NewPassword) < 3 || len(c.NewPassword) > 100 {
		return fmt.Errorf(
			"invalid new password: %w",
			app_errors.ErrInvalidArgument,
		)
	}

	return nil
}
