package patches_infra_pijul

import (
	"context"
	"fmt"
	"os/exec"
	"path/filepath"

	"github.com/google/uuid"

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

	channel := "review-" + uuid.NewString()

	// ----------------------------------------------------------------
	// Создаем временный канал
	// ----------------------------------------------------------------

	cmd := exec.CommandContext(
		ctx,
		"pijul",
		"fork",
		channel,
	)
	cmd.Dir = repositoryPath

	output, err := cmd.CombinedOutput()
	if err != nil {
		return domain.PatchDetails{}, fmt.Errorf(
			"fork channel: %w\n%s",
			err,
			string(output),
		)
	}

	defer func() {
		cmd := exec.Command(
			"pijul",
			"channel",
			"delete",
			channel,
		)

		cmd.Dir = repositoryPath

		if output, err := cmd.CombinedOutput(); err != nil {
			fmt.Printf(
				"failed to delete review channel %s:\n%s\n%s\n",
				channel,
				err,
				string(output),
			)
		}
	}()

	cmd = exec.CommandContext(
		ctx,
		"pijul",
		"channel",
		"switch",
		channel,
	)

	cmd.Dir = repositoryPath

	output, err = cmd.CombinedOutput()
	if err != nil {
		return domain.PatchDetails{}, fmt.Errorf(
			"can't switch to temporaty channel: %w\n%s",
			err,
			string(output),
		)
	}

	cmd = exec.CommandContext(
		ctx,
		"pijul",
		"unrecord",
		patchHash,
		"--reset",
	)

	cmd.Dir = repositoryPath

	output, err = cmd.CombinedOutput()
	if err != nil {
		return domain.PatchDetails{}, fmt.Errorf(
			"unrecord patch: %w\n%s",
			err,
			string(output),
		)
	}

	cmd = exec.CommandContext(
		ctx,
		"pijul",
		"channel",
		"switch",
		"main",
	)

	cmd.Dir = repositoryPath

	output, err = cmd.CombinedOutput()
	if err != nil {
		return domain.PatchDetails{}, fmt.Errorf(
			"switch to main: %w\n%s",
			err,
			string(output),
		)
	}

	cmd = exec.CommandContext(
		ctx,
		"pijul",
		"diff",
		"--channel",
		channel,
	)

	cmd.Dir = repositoryPath

	output, err = cmd.CombinedOutput()
	if err != nil {
		return domain.PatchDetails{}, fmt.Errorf(
			"diff: %w\n%s",
			err,
			string(output),
		)
	}

	details, err := parsePatch(
		patchHash,
		string(output),
	)
	if err != nil {
		return domain.PatchDetails{}, err
	}

	return details, nil
}
