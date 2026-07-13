package patches_infra_pijul

import (
	"context"
	"fmt"
	"os/exec"
	"path/filepath"

	"codeshare/internal/app/domain"
)

func (p *Pijul) GetFile(
	ctx context.Context,
	repository domain.Repository,
	file string,
) (string, error) {

	filePath := filepath.Join(
		repository.CacheName,
		file,
	)

	fmt.Println(filePath)

	cmd := exec.CommandContext(
		ctx,
		"cat",
		"-n",
		filePath,
	)
	cmd.Dir = p.cacheDir

	output, err := cmd.CombinedOutput()
	if err != nil {
		return "", fmt.Errorf(
			"file reading: %w\n%s",
			err,
			string(output),
		)
	}

	return string(output), nil
}
