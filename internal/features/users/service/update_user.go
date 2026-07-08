package users_service

import (
	"codeshare/internal/app/domain"
	"context"
	"fmt"
)

func (s *UsersService) UpdateUser(
	ctx context.Context,
	user domain.User,
) (domain.User, error) {

	if err := user.Validate(); err != nil {
		return domain.User{}, fmt.Errorf("validate user domain: %w", err)
	}

	user, err := s.usersRepository.UpdateUser(ctx, user)
	if err != nil {
		return domain.User{}, fmt.Errorf("update user: %w", err)
	}

	return user, nil
}
