package users_service

import (
	"codeshare/internal/app/auth"
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"errors"
	"fmt"
)

func (s *UsersService) CreateUser(
	ctx context.Context,
	req domain.CreateUser,
) (domain.User, error) {

	if err := req.Validate(); err != nil {
		return domain.User{}, err
	}

	hash, err := auth.HashPassword(req.Password)
	if err != nil {
		return domain.User{}, err
	}

	user := domain.NewUser(
		domain.UninitID,
		req.Email,
		hash,
	)

	user, err = s.usersRepository.CreateUser(ctx, user)
	if err != nil {
		if errors.Is(err, app_errors.ErrConflict) {
			return domain.User{}, err
		}

		return domain.User{}, fmt.Errorf("create user: %w", err)
	}

	return user, nil
}
