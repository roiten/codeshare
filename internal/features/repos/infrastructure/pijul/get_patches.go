package infra_pijul

import (
	"context"
	"encoding/json"
	"os/exec"
	"path/filepath"

	"codeshare/internal/app/domain"
)

type pijulPatch struct {
	Hash      string   `json:"hash"`
	Authors   []string `json:"authors"`
	Timestamp string   `json:"timestamp"`
	Message   string   `json:"message"`
}

func (c *Cloner) GetPatches(
	ctx context.Context,
	repository domain.Repository,
) ([]domain.Patch, error) {

	repositoryPath := filepath.Join(
		c.cacheDir,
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

	var raw []pijulPatch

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
