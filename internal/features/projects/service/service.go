package projects_service

import (
	"context"

	"codeshare/internal/app/domain"
)

type RepositoryStorageImpl struct {
	cloner Cloner
	repo   Repository
}

type Cloner interface {
	Clone(ctx context.Context, repository domain.Repository) error
}

type Repository interface {
	SaveRepository(ctx context.Context, rep domain.Repository) (domain.Repository, error)
	GetRepositories(ctx context.Context, owner string) ([]domain.Repository, error)
	GetAllRepositories(ctx context.Context) ([]domain.Repository, error)
}

func NewRepositoryStorage(cloner Cloner, repo Repository) *RepositoryStorageImpl {
	return &RepositoryStorageImpl{
		cloner: cloner,
		repo:   repo,
	}
}

func (s *RepositoryStorageImpl) Clone(ctx context.Context, repository domain.Repository) error {
	return s.cloner.Clone(ctx, repository)
}

func (s *RepositoryStorageImpl) SaveRepository(ctx context.Context, rep domain.Repository) (domain.Repository, error) {
	return s.repo.SaveRepository(ctx, rep)
}

func (s *RepositoryStorageImpl) GetRepositories(ctx context.Context, owner string) ([]domain.Repository, error) {
	return s.repo.GetRepositories(ctx, owner)
}

func (s *RepositoryStorageImpl) GetAllRepositories(ctx context.Context) ([]domain.Repository, error) {
	return s.repo.GetAllRepositories(ctx)
}
