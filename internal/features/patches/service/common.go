package patches_service

import (
	"context"
	"fmt"

	"codeshare/internal/app/domain"
)

type RepositoryReader interface {
	GetRepositoryByID(ctx context.Context, id int64) (domain.Repository, error)
}
type Pijul interface {
	GetPatches(ctx context.Context, repository domain.Repository) ([]domain.Patch, error)
	GetPatch(ctx context.Context, repository domain.Repository, patchHash string) (domain.PatchDetails, error)
	GetFile(ctx context.Context, repository domain.Repository, path string) (string, error)
}

type Service struct {
	repositoryReader RepositoryReader
	commander        Pijul
}

func NewService(
	repositoryReader RepositoryReader,
	commander Pijul,
) *Service {
	return &Service{
		repositoryReader: repositoryReader,
		commander:        commander,
	}
}

func (s *Service) GetPatches(
	ctx context.Context,
	repositoryID int64,
) ([]domain.Patch, error) {

	repository, err := s.repositoryReader.GetRepositoryByID(ctx, repositoryID)
	if err != nil {
		return nil, fmt.Errorf("get repository: %w", err)
	}

	patches, err := s.commander.GetPatches(ctx, repository)
	if err != nil {
		return nil, fmt.Errorf("get patches: %w", err)
	}

	return patches, nil
}

func (s *Service) GetPatch(
	ctx context.Context,
	repositoryID int64,
	patchHash string,
) (domain.PatchDetails, error) {

	repository, err := s.repositoryReader.GetRepositoryByID(
		ctx,
		repositoryID,
	)
	if err != nil {
		return domain.PatchDetails{}, err
	}

	return s.commander.GetPatch(
		ctx,
		repository,
		patchHash,
	)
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

// func (s *Service) GetPatchChunk(
// 	ctx context.Context,
// 	repositoryID int64,
// 	patchHash string,
// 	page int,
// 	pageSize int,
// ) (domain.ChunkedPatchDetails, error) {

// 	repository, err := s.repositoryReader.GetRepositoryByID(ctx, repositoryID)
// 	if err != nil {
// 		return domain.ChunkedPatchDetails{}, err
// 	}

// 	if pageSize <= 0 || pageSize > 100 {
// 		pageSize = 10
// 	}

// 	return s.commander.GetPatchChunk(
// 		ctx,
// 		repository,
// 		patchHash,
// 		page,
// 		pageSize,
// 	)
// }
