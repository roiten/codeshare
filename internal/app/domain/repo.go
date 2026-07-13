package domain

import (
	"codeshare/internal/features/projects/infrastructure/utils"
	"context"
)

type Repository struct {
	ID        int64
	URL       string
	CacheName string
	OwnerName string
}

func NewRepository(id int64, url string, cacheName utils.CacheName) (Repository, error) {

	return Repository{
		ID:        id,
		URL:       url,
		CacheName: cacheName.User + "/" + cacheName.Project,
		OwnerName: cacheName.User,
	}, nil
}

type RepositoryStorage interface {
	Clone(ctx context.Context, repository Repository) error
	SaveRepository(ctx context.Context, rep Repository) (Repository, error)
	GetRepositories(ctx context.Context, owner string) ([]Repository, error)
	GetAllRepositories(ctx context.Context) ([]Repository, error)
}
