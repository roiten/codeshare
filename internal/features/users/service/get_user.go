package users_service

import (
	"codeshare/internal/app/domain"
	"context"
	"fmt"
)

func (s *UsersService) GetUserByID(
	ctx context.Context,
	userId int64,
) (domain.User, error) {

	user, err := s.usersRepository.GetUserByID(ctx, userId)
	if err != nil {
		return domain.User{}, fmt.Errorf("get user by id: %w", err)
	}

	return user, nil
}

func (s *UsersService) GetUsersByEmail(
	ctx context.Context,
	email string,
) ([]domain.User, error) {

	users, err := s.usersRepository.GetUsersByEmail(ctx, email)
	if err != nil {
		return nil, fmt.Errorf("get users by email: %w", err)
	}

	return users, nil
}
