package domain

import (
	app_errors "codeshare/internal/app/errors"
	"fmt"
	"regexp"
)

type CreateUser struct {
	Email    string
	Password string
}

func NewCreateUser(email, password string) CreateUser {
	return CreateUser{
		Email:    email,
		Password: password,
	}
}

func (u *CreateUser) Validate() error {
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

	pwdLen := len([]rune(u.Password))
	if pwdLen < 3 || pwdLen > 100 {
		return fmt.Errorf(
			"invalid `Password` len: %d: %w",
			pwdLen,
			app_errors.ErrInvalidArgument,
		)
	}

	return nil
}
