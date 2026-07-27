package projects_service

import (
	"context"
	"fmt"

	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"codeshare/internal/features/projects/infrastructure/utils"
)

type RepositoryStorage interface {
	SaveRepository(ctx context.Context, rep domain.Repository) (domain.Repository, error)
	GetRepositoryByID(ctx context.Context, repositoryID int64) (domain.Repository, error)
	GetRepositoriesByOwnerID(ctx context.Context, ownerID int64) ([]domain.Repository, error)
	GetAccessibleRepositories(ctx context.Context, userID int64) ([]domain.RepositoryWithAccess, error)
	ChangeRepositoryAccess(ctx context.Context, req domain.ChangeRepositoryAccessRequest) error
	DeleteRepositoryAccess(ctx context.Context, repositoryID, userID int64) error
	GetRepositoryUsers(ctx context.Context, repositoryID int64) ([]domain.GetRepositoryUsersResponse, error)
}

type RepositoryCloner interface {
	Clone(ctx context.Context, repository domain.Repository) error
	GetChannels(ctx context.Context, repository domain.Repository) ([]domain.Channel, error)
}

type Service struct {
	storage RepositoryStorage
	cloner  RepositoryCloner
}

func NewService(storage RepositoryStorage, cloner RepositoryCloner) *Service {
	return &Service{
		storage: storage,
		cloner:  cloner,
	}
}

func (s *Service) CreateRepository(
	ctx context.Context,
	url string,
	userID int64,
) (domain.Repository, error) {
	if url == "" {
		return domain.Repository{}, app_errors.NewInvalidArgument("url is required")
	}

	cacheInfo, err := utils.GetCacheNameByURL(url)
	if err != nil {
		return domain.Repository{}, fmt.Errorf("failed to parse url: %w", err)
	}

	repository := domain.Repository{
		URL:       url,
		CacheName: cacheInfo.User + "/" + cacheInfo.Project,
		OwnerID:   userID,
		Status:    "cloning",
	}

	savedRepo, err := s.storage.SaveRepository(ctx, repository)
	if err != nil {
		return domain.Repository{}, fmt.Errorf("failed to save repository: %w", err)
	}

	if err := s.cloner.Clone(ctx, savedRepo); err != nil {
		// TODO: Здесь нужен механизм отката
		return domain.Repository{}, fmt.Errorf("failed to clone repository: %w", err)
	}

	return savedRepo, nil
}

func (s *Service) GetRepositoriesByOwnerID(
	ctx context.Context,
	ownerID int64,
) ([]domain.Repository, error) {
	return s.storage.GetRepositoriesByOwnerID(ctx, ownerID)
}

func (s *Service) GetAccessibleRepositories(
	ctx context.Context,
	userID int64,
) ([]domain.RepositoryWithAccess, error) {
	return s.storage.GetAccessibleRepositories(ctx, userID)
}

func (s *Service) ChangeRepositoryAccess(
	ctx context.Context,
	req domain.ChangeRepositoryAccessRequest,
) error {
	if req.RepositoryID <= 0 || req.UserID <= 0 {
		return app_errors.NewInvalidArgument("invalid repository or user id")
	}
	return s.storage.ChangeRepositoryAccess(ctx, req)
}

func (s *Service) DeleteRepositoryAccess(
	ctx context.Context,
	repositoryID, userID int64,
) error {
	if repositoryID <= 0 || userID <= 0 {
		return app_errors.NewInvalidArgument("invalid repository or user id")
	}
	return s.storage.DeleteRepositoryAccess(ctx, repositoryID, userID)
}

func (s *Service) GetRepositoryChannels(
	ctx context.Context,
	repositoryID int64,
) ([]domain.Channel, error) {
	if repositoryID <= 0 {
		return nil, app_errors.NewInvalidArgument("invalid repository id")
	}

	repo, err := s.storage.GetRepositoryByID(ctx, repositoryID)
	if err != nil {
		return nil, fmt.Errorf("failed to get repository: %w", err)
	}

	return s.cloner.GetChannels(ctx, repo)
}

func (s *Service) GetRepositoryUsers(
	ctx context.Context,
	repositoryID int64,
) ([]domain.GetRepositoryUsersResponse, error) {
	return s.storage.GetRepositoryUsers(ctx, repositoryID)
}
