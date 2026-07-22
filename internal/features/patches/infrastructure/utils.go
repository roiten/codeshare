package patches_infra_pijul

import (
	"bufio"
	"fmt"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"

	"codeshare/internal/app/domain"
)

var (
	replacementRegexp = regexp.MustCompile(
		`^\d+\.\s+([A-Za-z]+)\s+in\s+"([^"]+)":(\d+)`,
	)

	movedRegexp = regexp.MustCompile(
		`^\d+\.\s+Moved:\s+"([^"]+)"\s+"([^"]+)"`,
	)

	anyHunkRegexp = regexp.MustCompile(
		`^\d+\.\s+`,
	)
)

func parsePatch(hash, change string) (domain.PatchDetails, error) {
	patch := domain.PatchDetails{
		Hash: hash,
	}

	var (
		currentFile *domain.PatchFile
		currentHunk *domain.PatchHunk
	)

	scanner := bufio.NewScanner(strings.NewReader(change))

	for scanner.Scan() {
		line := scanner.Text()

		file, hunk := parseHeader(line)
		if file != nil {
			currentFile = findFile(&patch, file)

			currentFile.Operation = file.Operation
			currentFile.IsDirectory = file.IsDirectory

			currentFile.Hunks = append(currentFile.Hunks, *hunk)
			currentHunk = &currentFile.Hunks[len(currentFile.Hunks)-1]

			continue
		}

		if currentHunk == nil {
			continue
		}

		if skipLine(line) {
			continue
		}

		appendPatchLine(currentHunk, line)
	}

	if err := scanner.Err(); err != nil {
		return domain.PatchDetails{}, err
	}

	if len(patch.Files) == 0 {
		return domain.PatchDetails{}, fmt.Errorf("no files found")
	}

	return patch, nil
}

func parseHeader(line string) (*domain.PatchFile, *domain.PatchHunk) {
	if file, hunk := parseModernHeader(line); file != nil {
		return file, hunk
	}

	if file, hunk := parseLegacyHeader(line); file != nil {
		return file, hunk
	}

	return nil, nil
}

func findFile(
	patch *domain.PatchDetails,
	file *domain.PatchFile,
) *domain.PatchFile {

	for i := range patch.Files {
		if patch.Files[i].Path == file.Path {
			return &patch.Files[i]
		}
	}

	patch.Files = append(patch.Files, *file)

	return &patch.Files[len(patch.Files)-1]
}

func parseModernHeader(line string) (*domain.PatchFile, *domain.PatchHunk) {
	var operation string

	switch {
	case strings.Contains(line, "File addition:"):
		operation = "addition"
	case strings.Contains(line, "File deletion:"):
		operation = "deletion"
	case strings.Contains(line, "File replacement:"):
		operation = "replacement"
	default:
		return nil, nil
	}

	parts := strings.Split(line, `"`)

	if len(parts) < 2 {
		return nil, nil
	}

	path := parts[1]

	if len(parts) >= 4 && parts[3] != "" {
		path = filepath.Join(parts[3], path)
	}

	return &domain.PatchFile{
			Path:        path,
			Operation:   operation,
			IsDirectory: strings.Contains(line, "+dx"),
		}, &domain.PatchHunk{
			Line: 1,
		}
}

func parseLegacyHeader(line string) (*domain.PatchFile, *domain.PatchHunk) {
	if m := replacementRegexp.FindStringSubmatch(line); m != nil {
		lineNumber, _ := strconv.Atoi(m[3])

		return &domain.PatchFile{
				Path:      m[2],
				Operation: strings.ToLower(m[1]),
			}, &domain.PatchHunk{
				Line: lineNumber,
			}
	}

	if m := movedRegexp.FindStringSubmatch(line); m != nil {
		oldPath := m[1]
		newPath := m[2]

		if !strings.Contains(newPath, "/") {
			newPath = filepath.Join(filepath.Dir(oldPath), newPath)
		}

		return &domain.PatchFile{
				Path:      newPath,
				Operation: "moved",
			}, &domain.PatchHunk{
				Lines: []domain.PatchLine{
					{
						Type: "move",
						Text: oldPath + " -> " + newPath,
					},
				},
			}
	}

	return nil, nil
}

func skipLine(line string) bool {
	switch {
	case line == "":
		return true
	case strings.HasPrefix(line, "B:"):
		return true
	case strings.HasPrefix(line, "BF:"):
		return true
	case strings.HasPrefix(line, "up "):
		return true
	case strings.HasPrefix(line, "  up "):
		return true
	case strings.HasPrefix(line, "down "):
		return true
	case strings.Contains(line, " new "):
		return true
	case strings.HasPrefix(line, "+dx"):
		return true
	case strings.HasPrefix(line, "+fx"):
		return true
	}

	return false
}

func appendPatchLine(hunk *domain.PatchHunk, line string) {
	patchLine := domain.PatchLine{
		Type: " ",
		Text: line,
	}

	switch {
	case strings.HasPrefix(line, "-"):
		patchLine.Type = "-"
		patchLine.Text = strings.TrimPrefix(line, "- ")

	case strings.HasPrefix(line, "+"):
		patchLine.Type = "+"
		patchLine.Text = strings.TrimPrefix(line, "+ ")
	}

	hunk.Lines = append(hunk.Lines, patchLine)
}