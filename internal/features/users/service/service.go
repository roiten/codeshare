package users_service

import (
	"codeshare/internal/app/domain"
	"context"
)

type UsersService struct {
	usersRepository UsersRepository
}

type UsersRepository interface {
	CreateUser(ctx context.Context, user domain.User) (domain.User, error)
	GetUserByID(ctx context.Context, userId int64) (domain.User, error)
	GetUsersByEmail(ctx context.Context, email string) ([]domain.User, error)
	DeleteUser(ctx context.Context, userId int64) error
	UpdateEmail(ctx context.Context, userId int64, email string) (domain.User, error)
	UpdatePassword(ctx context.Context, userId int64, hash string) error
}

func NewUsersService(newUsersRepo UsersRepository) *UsersService {
	return &UsersService{
		usersRepository: newUsersRepo,
	}
}
