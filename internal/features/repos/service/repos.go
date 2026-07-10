package service_repositories

import (
	"context"

	"codeshare/internal/app/domain"
)

type Service struct {
	cloner domain.RepositoryCloner
}

func NewService(
	cloner domain.RepositoryCloner,
) *Service {

	return &Service{
		cloner: cloner,
	}
}

type CreateRepositoryRequest struct {
	ID        int64
	URL       string
	CacheName string
}

func (s *Service) CreateRep(
	ctx context.Context,
	req CreateRepositoryRequest,
) (domain.Repository, error) {

	repository, err := domain.NewRepository(
		req.ID,
		req.URL,
		req.CacheName,
	)
	if err != nil {
		return domain.Repository{}, err
	}

	if err := s.cloner.Clone(ctx, repository); err != nil {
		return domain.Repository{}, err
	}

	return repository, nil
}

func (s *Service) GetPatches(
	ctx context.Context,
	repositoryID int64,
) ([]domain.Patch, error) {

	// пока мок
	// потом буду получать cache name из БД.

	repository, _ := domain.NewRepository(
		1,
		"",
		"1",
	)

	return s.cloner.GetPatches(
		ctx,
		repository,
	)
}
