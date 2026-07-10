package domain

import (
	"context"
	"errors"
	"time"
)

type Repository struct {
	ID        int64
	URL       string
	CacheName string
}

func NewRepository(id int64, url string, cacheName string) (Repository, error) {
	if cacheName == "" {
		return Repository{}, errors.New("repository cache name is required")
	}

	return Repository{
		ID:        id,
		URL:       url,
		CacheName: cacheName,
	}, nil
}

type Patch struct {
	Hash      string
	Authors   []string
	Timestamp time.Time
	Message   string
}

type RepositoryCloner interface {
	Clone(ctx context.Context, repository Repository) error

	GetPatches(ctx context.Context, repository Repository) ([]Patch, error)
}
