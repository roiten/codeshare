package domain

import (
	app_errors "codeshare/internal/app/errors"
	"fmt"
	"regexp"
)

type User struct {
	ID       int
	Nickname string
	Email    *string
}

func NewUser(id int, nick string, email *string) User {
	return User{
		ID:       id,
		Nickname: nick,
		Email:    email,
	}
}

func NewUserUninit(nick string, email *string) User {
	return NewUser(UninitID, nick, email)
}

func (u *User) Validate() error {
	nicknameLength := len([]rune(u.Nickname))
	if nicknameLength < 3 || nicknameLength > 30 {
		return fmt.Errorf(
			"invalid `Nickname` len: %d: %w",
			nicknameLength,
			app_errors.ErrInvalidArgument,
		)
	}

	if u.Email != nil {
		emailLen := len([]rune(*u.Email))
		if emailLen < 3 || emailLen > 30 {
			return fmt.Errorf(
				"invalid `Email` len: %d: %w",
				emailLen,
				app_errors.ErrInvalidArgument,
			)
		}

		re := regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
		if !re.MatchString(*u.Email) {
			return fmt.Errorf(
				"invalid `Email` format %w",
				app_errors.ErrInvalidArgument,
			)
		}
	}

	return nil
}
