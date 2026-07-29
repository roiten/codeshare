package files_service

import (
	"codeshare/internal/app/domain"
	"context"
)

type RepositoryReader interface {
	GetRepositoryByID(ctx context.Context, id int64) (domain.Repository, error)
}
type Commander interface {
	GetFile(ctx context.Context, repository domain.Repository, path string) (string, error)
	GetProjectStructure(ctx context.Context, repository domain.Repository) ([]domain.FileItem, error)
}

type Service struct {
	repositoryReader RepositoryReader
	commander        Commander
}

func NewService(
	repositoryReader RepositoryReader,
	commander Commander,
) *Service {
	return &Service{
		repositoryReader: repositoryReader,
		commander:        commander,
	}
}

func (s *Service) GetFile(
	ctx context.Context,
	repositoryID int64,
	file string,
) (string, error) {

	repository, err := s.repositoryReader.GetRepositoryByID(
		ctx,
		repositoryID,
	)
	if err != nil {
		return "", err
	}

	return s.commander.GetFile(
		ctx,
		repository,
		file,
	)
}

func (s *Service) GetProjectStructure(
	ctx context.Context,
	repositoryID int64,
) ([]domain.FileItem, error) {
	repository, err := s.repositoryReader.GetRepositoryByID(ctx, repositoryID)
	if err != nil {
		return nil, err
	}

	return s.commander.GetProjectStructure(ctx, repository)
}
