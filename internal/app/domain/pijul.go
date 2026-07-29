package domain

import (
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
	OldPath     string      `json:"oldPath,omitempty"`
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
