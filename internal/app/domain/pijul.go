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
	Hash  string      `json:"hash"`
	Files []PatchFile `json:"files"`
}

type PatchFile struct {
	Path        string      `json:"path"`
	Operation   string      `json:"operation"`
	IsDirectory bool        `json:"isDirectory"`
	Hunks       []PatchHunk `json:"hunks"`
}

type PatchHunk struct {
	Line  int         `json:"line"`
	Lines []PatchLine `json:"lines"`
}

type PatchLine struct {
	Type string `json:"type"`
	Text string `json:"text"`
}

type Pijul interface {
	GetPatches(ctx context.Context, repository Repository) ([]Patch, error)

	GetPatch(
		ctx context.Context,
		repository Repository,
		patchHash string,
	) (PatchDetails, error)

	GetFile(
		ctx context.Context,
		repository Repository,
		path string,
	) (string, error)
}