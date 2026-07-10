package users_service

import (
	"codeshare/internal/app/auth"
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"fmt"
)

func (s *UsersService) ChangePassword(
	ctx context.Context,
	req domain.ChangePassword,
) error {

	if err := req.Validate(); err != nil {
		return fmt.Errorf("validate change password: %w", err)
	}

	user, err := s.usersRepository.GetUserByID(ctx, req.ID)
	if err != nil {
		return fmt.Errorf("get user: %w", err)
	}

	if err := auth.CheckPassword(user.PasswordHash, req.OldPassword); err != nil {
		return fmt.Errorf("invalid old password: %w", app_errors.ErrInvalidCredentials)
	}

	hash, err := auth.HashPassword(req.NewPassword)
	if err != nil {
		return fmt.Errorf("hash password: %w", err)
	}

	if err := s.usersRepository.UpdatePassword(ctx, req.ID, hash); err != nil {
		return fmt.Errorf("update password: %w", err)
	}

	return nil
}
