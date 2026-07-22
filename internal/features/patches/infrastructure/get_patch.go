package patches_infra_pijul

import (
	"context"
	"fmt"
	"os/exec"
	"path/filepath"

	"codeshare/internal/app/domain"
)

func (p *Pijul) GetPatch(
	ctx context.Context,
	repository domain.Repository,
	patchHash string,
) (domain.PatchDetails, error) {

	repositoryPath := filepath.Join(
		p.cacheDir,
		repository.CacheName,
	)

	cmd := exec.CommandContext(
		ctx,
		"pijul",
		"change",
		patchHash,
	)

	cmd.Dir = repositoryPath

	output, err := cmd.CombinedOutput()
	if err != nil {
		return domain.PatchDetails{}, fmt.Errorf(
			"change: %w\n%s",
			err,
			string(output),
		)

	}

	return parsePatch(
		patchHash,
		string(output),
	)
}
