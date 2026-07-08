package users_service

import (
	"codeshare/internal/app/domain"
	"context"
	"fmt"
)

func (s *UsersService) UpdateEmail(
	ctx context.Context,
	req domain.UpdateEmail,
) (domain.User, error) {

	if err := req.Validate(); err != nil {
		return domain.User{}, fmt.Errorf("validate update email: %w", err)
	}

	user, err := s.usersRepository.UpdateEmail(ctx, req.ID, req.Email)
	if err != nil {
		return domain.User{}, fmt.Errorf("update email: %w", err)
	}

	return user, nil
}
