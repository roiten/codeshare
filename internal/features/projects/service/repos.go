package projects_service

import (
	"context"

	"codeshare/internal/app/domain"
	"codeshare/internal/features/projects/infrastructure/utils"
)

type Service struct {
	storage domain.RepositoryStorage
}

func NewService(
	storage domain.RepositoryStorage,
) *Service {

	return &Service{
		storage: storage,
	}
}

type CreateRepositoryRequest struct {
	URL string
}

func (s *Service) CreateRep(
	ctx context.Context,
	req CreateRepositoryRequest,
) (domain.Repository, error) {

	repositoryUrl := req.URL
	cacheName, err := utils.GetCacheNameByURL(repositoryUrl)
	if err != nil {
		return domain.Repository{}, err
	}

	repository, err := domain.NewRepository(
		-1,
		req.URL,
		cacheName,
	)

	if err != nil {
		return domain.Repository{}, err
	}

	if err := s.storage.Clone(ctx, repository); err != nil {
		return domain.Repository{}, err
	}

	repository, err = s.storage.SaveRepository(ctx, repository)
	//вот тут бы по идее откат делать сохраненной репы
	if err != nil {
		return domain.Repository{}, err
	}

	return repository, nil
}

func (s *Service) GetRepositories(
	ctx context.Context,
	owner string,
) ([]domain.Repository, error) {
	return s.storage.GetRepositories(ctx, owner)
}

func (s *Service) GetAllRepositories(
	ctx context.Context,
) ([]domain.Repository, error) {
	return s.storage.GetAllRepositories(ctx)
}
