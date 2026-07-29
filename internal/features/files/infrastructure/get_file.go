package files_infrastructure

import (
	"context"
	"fmt"
	"io/fs"
	"os/exec"
	"path/filepath"

	"codeshare/internal/app/domain"
)

func (c *Commander) GetFile(
	ctx context.Context,
	repository domain.Repository,
	file string,
) (string, error) {

	filePath := filepath.Join(
		repository.CacheName,
		file,
	)

	cmd := exec.CommandContext(
		ctx,
		"cat",
		"-n",
		filePath,
	)
	cmd.Dir = c.cacheDir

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

func (c *Commander) GetProjectStructure(
	ctx context.Context,
	repository domain.Repository,
) ([]domain.FileItem, error) {
	rootPath := filepath.Join(c.cacheDir, repository.CacheName)
	var result []domain.FileItem

	err := filepath.WalkDir(rootPath, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}

		relPath, err := filepath.Rel(rootPath, path)
		if err != nil {
			return err
		}

		if relPath == "." {
			return nil
		}

		if d.IsDir() {
			name := d.Name()
			if name == ".git" || name == "node_modules" || name == "dist" || name == "build" || name == "vendor" {
				return filepath.SkipDir
			}
		}

		itemType := "file"
		if d.IsDir() {
			itemType = "dir"
		}

		result = append(result, domain.FileItem{
			Path: filepath.ToSlash(relPath),
			Type: itemType,
		})

		return nil
	})

	if err != nil {
		return nil, err
	}

	return result, nil
}
