package patches_infra_pijul

import (
	"context"
	"encoding/json"
	"os/exec"
	"path/filepath"

	"codeshare/internal/app/domain"
)

func (p *Pijul) GetPatches(
	ctx context.Context,
	repository domain.Repository,
) ([]domain.Patch, error) {

	repositoryPath := filepath.Join(
		p.cacheDir,
		repository.CacheName,
	)

	cmd := exec.CommandContext(
		ctx,
		"pijul",
		"log",
		"--output-format",
		"json",
	)

	cmd.Dir = repositoryPath

	output, err := cmd.Output()
	if err != nil {
		return nil, err
	}

	var raw []domain.Patch

	if err := json.Unmarshal(output, &raw); err != nil {
		return nil, err
	}

	patches := make([]domain.Patch, 0, len(raw))

	for _, patch := range raw {

		patches = append(
			patches,
			domain.Patch{
				Hash:    patch.Hash,
				Authors: patch.Authors,
				Message: patch.Message,
			},
		)

	}

	return patches, nil
}
