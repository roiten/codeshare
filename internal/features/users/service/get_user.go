package users_service

import (
	"codeshare/internal/app/domain"
	"context"
	"fmt"
)

func (s *UsersService) GetUserByID(
	ctx context.Context,
	userId int,
) (domain.User, error) {

	user, err := s.usersRepository.GetUserByID(ctx, userId)
	if err != nil {
		return domain.User{}, fmt.Errorf("get user by id: %w", err)
	}

	return user, nil
}

func (s *UsersService) GetUserByEmail(
	ctx context.Context,
	email string,
) (domain.User, error) {

	user, err := s.usersRepository.GetUserByEmail(ctx, email)
	if err != nil {
		return domain.User{}, fmt.Errorf("get user by email: %w", err)
	}

	return user, nil
}
