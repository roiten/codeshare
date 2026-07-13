package domain

import (
	"context"
	"time"
)

type Patch struct {
	Hash      string
	Authors   []string
	Timestamp time.Time
	Message   string
}

type PatchDetails struct {
	Hash  string
	Hunks []PatchHunk
}

type PatchHunk struct {
	Index     int
	File      string
	Operation string
	Line      int

	Lines []PatchLine
}

type PatchLine struct {
	Type string
	Text string
}

type Pijul interface {
	GetPatches(ctx context.Context, repository Repository) ([]Patch, error)
	GetPatch(ctx context.Context, repository Repository, patchHash string) (PatchDetails, error)
	GetFile(ctx context.Context, repository Repository, file string) (string, error)
}
