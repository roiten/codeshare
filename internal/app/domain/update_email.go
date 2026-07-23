package domain

import (
	app_errors "codeshare/internal/app/errors"
	"fmt"
	"regexp"
)

type UpdateEmail struct {
	ID    int64
	Email string
}

func NewUpdateEmail(id int64, email string) UpdateEmail {
	return UpdateEmail{
		ID:    id,
		Email: email,
	}
}

func (u *UpdateEmail) Validate() error {
	if u.ID == UninitID {
		return fmt.Errorf("invalid id: %w", app_errors.ErrInvalidArgument)
	}

	emailLen := len([]rune(u.Email))
	if emailLen < 3 || emailLen > 30 {
		return fmt.Errorf(
			"invalid `Email` len: %d: %w",
			emailLen,
			app_errors.ErrInvalidArgument,
		)
	}

	re := regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
	if !re.MatchString(u.Email) {
		return fmt.Errorf(
			"invalid `Email` format: %w",
			app_errors.ErrInvalidArgument,
		)
	}

	return nil
}
