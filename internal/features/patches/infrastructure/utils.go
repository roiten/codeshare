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
	fileRegexp = regexp.MustCompile(
		`^\d+\.\s+File\s+(addition|replacement|deletion):\s+"([^"]+)"(?:\s+in\s+"([^"]*)")?`,
	)

	movedRegexp = regexp.MustCompile(
		`^\d+\.\s+Moved:\s+"([^"]+)"\s+"([^"]+)"`,
	)

	anyHunkRegexp = regexp.MustCompile(
		`^\d+\.\s+`,
	)

	hunkRegexp = regexp.MustCompile(
		`^\d+\.\s+([A-Za-z ]+)\s+in\s+"([^"]+)":(\d+)`,
	)
)

type moveResolver struct {
	dirs map[string]string
}

func newMoveResolver() *moveResolver {
	return &moveResolver{
		dirs: make(map[string]string),
	}
}

func (r *moveResolver) Register(oldPath, newPath string) {
	oldPath = filepath.Clean(oldPath)
	newPath = filepath.Clean(newPath)

	if oldPath == "." || newPath == "." {
		return
	}

	r.dirs[oldPath] = newPath
}

func (r *moveResolver) Resolve(oldPath, newPath string) string {
	newPath = filepath.Clean(newPath)

	if strings.Contains(newPath, "/") {
		return newPath
	}

	oldPath = filepath.Clean(oldPath)

	bestFrom := ""
	bestTo := ""

	for from, to := range r.dirs {
		if oldPath == from || strings.HasPrefix(oldPath, from+"/") {
			if len(from) > len(bestFrom) {
				bestFrom = from
				bestTo = to
			}
		}
	}

	if bestFrom == "" {
		return filepath.Join(filepath.Dir(oldPath), newPath)
	}

	rel, err := filepath.Rel(bestFrom, oldPath)
	if err != nil {
		return filepath.Join(filepath.Dir(oldPath), newPath)
	}

	parent := filepath.Dir(rel)
	if parent == "." {
		parent = ""
	}

	return filepath.Join(bestTo, parent, newPath)
}

func parsePatch(hash, change string) (domain.PatchDetails, error) {
	patch := domain.PatchDetails{
		Hash: hash,
	}

	resolver := newMoveResolver()

	var (
		currentFile *domain.PatchFile
		currentHunk *domain.PatchHunk
	)

	scanner := bufio.NewScanner(strings.NewReader(change))

	for scanner.Scan() {
		line := scanner.Text()

		file, hunk := parseHeader(line, resolver)
		if file != nil {
			currentFile = findFile(&patch, file)

			currentFile.Operation = file.Operation
			currentFile.IsDirectory = file.IsDirectory

			if currentFile.Path == "" {
				currentFile.Path = file.Path
			}

			if currentFile.OldPath == "" {
				currentFile.OldPath = file.OldPath
			}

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

func parseHeader(
	line string,
	resolver *moveResolver,
) (*domain.PatchFile, *domain.PatchHunk) {

	if file, hunk := parseFileChangeHeader(line); file != nil {
		return file, hunk
	}

	if file, hunk := parseHunkHeader(line); file != nil {
		return file, hunk
	}

	if file, hunk := parseMoveHeader(line, resolver); file != nil {
		return file, hunk
	}

	return nil, nil
}

func fileKey(file *domain.PatchFile) string {
	if file.Path != "" {
		return file.Path
	}

	return file.OldPath
}

func findFile(
	patch *domain.PatchDetails,
	file *domain.PatchFile,
) *domain.PatchFile {

	key := fileKey(file)

	for i := range patch.Files {
		if fileKey(&patch.Files[i]) == key {
			return &patch.Files[i]
		}
	}

	patch.Files = append(patch.Files, *file)

	return &patch.Files[len(patch.Files)-1]
}

// parseFileChangeHeader разбирает заголовки вида:
// File addition: "path"
// File replacement: "path"
// File deletion: "path"
func parseFileChangeHeader(line string) (*domain.PatchFile, *domain.PatchHunk) {
	m := fileRegexp.FindStringSubmatch(line)
	if m == nil {
		return nil, nil
	}

	operation := m[1]

	path := m[2]
	if m[3] != "" {
		path = filepath.Join(m[3], path)
	}

	file := &domain.PatchFile{
		Operation:   operation,
		IsDirectory: strings.Contains(line, "+dx"),
	}

	switch operation {
	case "addition":
		file.Path = path

	case "replacement":
		file.OldPath = path
		file.Path = path

	case "deletion":
		file.OldPath = path
	}

	return file, &domain.PatchHunk{
		Line: 1,
	}
}

// parseMoveHeader разбирает заголовки вида:
// Moved: "old" "new"
func parseMoveHeader(
	line string,
	resolver *moveResolver,
) (*domain.PatchFile, *domain.PatchHunk) {

	m := movedRegexp.FindStringSubmatch(line)
	if m == nil {
		return nil, nil
	}

	oldPath := filepath.Clean(m[1])
	newPath := resolver.Resolve(oldPath, m[2])

	isDirectory := strings.Contains(line, "+dx")

	if isDirectory {
		resolver.Register(oldPath, newPath)
	}

	return &domain.PatchFile{
			OldPath:     oldPath,
			Path:        newPath,
			Operation:   "moved",
			IsDirectory: isDirectory,
		}, &domain.PatchHunk{
			Line: 1,
			Lines: []domain.PatchLine{
				{
					Type: "move",
					Text: oldPath + " -> " + newPath,
				},
			},
		}
}

func skipLine(line string) bool {
	switch {
	case line == "":
		return true

	case strings.HasPrefix(line, "B:"):
		return true

	case strings.HasPrefix(line, "BF:"):
		return true

	case strings.HasPrefix(line, ":"):
		return true

	case strings.HasPrefix(line, "up "):
		return true

	case strings.HasPrefix(line, "  up "):
		return true

	case strings.HasPrefix(line, "down "):
		return true

	case strings.HasPrefix(line, "  down "):
		return true

	case strings.Contains(line, " new "):
		return true

	case strings.HasPrefix(line, "+dx"):
		return true

	case strings.HasPrefix(line, "+fx"):
		return true

	case strings.HasPrefix(line, "+x"):
		return true

	case anyHunkRegexp.MatchString(line):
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
	case strings.HasPrefix(line, "- "):
		patchLine.Type = "-"
		patchLine.Text = strings.TrimPrefix(line, "- ")

	case strings.HasPrefix(line, "+ "):
		patchLine.Type = "+"
		patchLine.Text = strings.TrimPrefix(line, "+ ")

	case strings.HasPrefix(line, "-"):
		patchLine.Type = "-"
		patchLine.Text = strings.TrimPrefix(line, "-")

	case strings.HasPrefix(line, "+"):
		patchLine.Type = "+"
		patchLine.Text = strings.TrimPrefix(line, "+")

	default:
		patchLine.Text = line
	}

	hunk.Lines = append(hunk.Lines, patchLine)
}

// parseHunkHeader разбирает заголовки вида:
// 1. Replacement in "src/main.go":35
// 2. Addition in "src/utils.go":10
// 3. Deletion in "src/old.go":5
// 4. Edit in "src/config.go":20
func parseHunkHeader(line string) (*domain.PatchFile, *domain.PatchHunk) {
	m := hunkRegexp.FindStringSubmatch(line)
	if m == nil {
		return nil, nil
	}

	var operation string

	// Маппинг типов операций из вывода pijul на внутренние типы
	switch strings.TrimSpace(m[1]) {
	case "Addition":
		operation = "addition"
	case "Replacement":
		operation = "replacement"
	case "Deletion":
		operation = "deletion"
	case "Edit":
		operation = "replacement"
	default:
		// Неизвестный тип ханка, игнорируем
		return nil, nil
	}

	path := filepath.Clean(m[2])

	// Парсим номер строки из третьей группы захвата
	lineNum := 1
	if len(m) > 3 && m[3] != "" {
		if n, err := strconv.Atoi(m[3]); err == nil {
			lineNum = n
		}
	}

	file := &domain.PatchFile{
		Operation: operation,
	}

	switch operation {
	case "addition":
		file.Path = path

	case "replacement":
		file.Path = path
		file.OldPath = path

	case "deletion":
		file.OldPath = path
	}

	return file, &domain.PatchHunk{
		Line: lineNum,
	}
}
