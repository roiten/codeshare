package users_service

import (
	"codeshare/internal/app/auth"
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"fmt"
)

func (s *UsersService) Login(
	ctx context.Context,
	email string,
	password string,
) (domain.User, error) {
	user, err := s.usersRepository.GetUserByEmail(ctx, email)
	if err != nil {
		return domain.User{}, fmt.Errorf("get user by email: %w", err)
	}

	if err := auth.CheckPassword(user.PasswordHash, password); err != nil {
		return domain.User{}, fmt.Errorf("check password: %w", app_errors.ErrInvalidCredentials)
	}

	return user, nil
}
