package infra_pijul

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"

	"codeshare/internal/app/domain"
)

type Cloner struct {
	cacheDir string
}

func NewCloner(cacheDir string) *Cloner {
	return &Cloner{
		cacheDir: cacheDir,
	}
}

func (c *Cloner) Clone(ctx context.Context, repository domain.Repository) error {
	if err := os.MkdirAll(c.cacheDir, 0755); err != nil {
		return err
	}

	repositoryPath := filepath.Join(c.cacheDir, repository.CacheName)

	cmd := exec.CommandContext(
		ctx,
		"pijul",
		"clone",
		repository.URL,
		repositoryPath,
	)

	output, err := cmd.CombinedOutput()
	if err != nil {
		return fmt.Errorf("clone repository: %w\n%s", err, string(output))
	}

	return nil
}

// нужен отдельный файл с методом GetPatches
// который будет вызывать pijul log
// roiten@thinkpad:~/codeshare/repositories/1$ pijul log
// Change C7EI3DHEEZV5ORV3QSHRBOLROSWEL5F3CL5YWRXSDXRTMBG5XYWQC
// Author: roiten ()
// Date: 2026-07-09 19:05:13 (MSK)

//     Add test

// Change GVPKWG3ZZT6ZTDYN2E7YED4SWPIICLIUNYQB4SVMBPMMBEDJ2RTQC
// Author:
// Date: 2026-07-09 19:05:13 (MSK)
// и отдать его сервису
