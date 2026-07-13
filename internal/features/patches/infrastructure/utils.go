package patches_infra_pijul

import (
	"bufio"
	"fmt"
	"regexp"
	"strconv"
	"strings"

	"codeshare/internal/app/domain"
)

var hunkRegexp = regexp.MustCompile(
	`^\d+\.\s+([A-Za-z]+)\s+in\s+"([^"]+)":(\d+)`,
)

func parsePatch(
	hash string,
	diff string,
) (domain.PatchDetails, error) {

	var (
		current *domain.PatchDetails
		hunk    *domain.PatchHunk
	)

	scanner := bufio.NewScanner(strings.NewReader(diff))

	for scanner.Scan() {

		line := scanner.Text()

		//-------------------------------------------------------
		// Новый hunk
		//-------------------------------------------------------

		if matches := hunkRegexp.FindStringSubmatch(line); matches != nil {

			if hunk != nil {
				current.Hunks = append(current.Hunks, *hunk)
			}

			if current == nil {

				current = &domain.PatchDetails{
					Hash: hash,
				}

			}

			lineNumber, _ := strconv.Atoi(matches[3])

			hunk = &domain.PatchHunk{
				Index:     len(current.Hunks),
				Operation: strings.ToLower(matches[1]),
				File:      matches[2],
				Line:      lineNumber,
			}

			continue
		}

		//-------------------------------------------------------
		// Неинтересные строки
		//-------------------------------------------------------

		if hunk == nil {
			continue
		}

		if strings.HasPrefix(line, "B:") {
			continue
		}

		if strings.HasPrefix(line, "  up ") {
			continue
		}

		if line == "" {
			continue
		}

		//-------------------------------------------------------
		// Удаленная строка
		//-------------------------------------------------------

		if strings.HasPrefix(line, "-") {

			hunk.Lines = append(
				hunk.Lines,
				domain.PatchLine{
					Type: "-",
					Text: strings.TrimPrefix(line, "- "),
				},
			)

			continue
		}

		//-------------------------------------------------------
		// Добавленная строка
		//-------------------------------------------------------

		if strings.HasPrefix(line, "+") {

			hunk.Lines = append(
				hunk.Lines,
				domain.PatchLine{
					Type: "+",
					Text: strings.TrimPrefix(line, "+ "),
				},
			)

			continue
		}
	}

	if err := scanner.Err(); err != nil {
		return domain.PatchDetails{}, err
	}

	if current == nil {
		return domain.PatchDetails{}, fmt.Errorf("no hunks found")
	}

	if hunk != nil {
		current.Hunks = append(current.Hunks, *hunk)
	}

	return *current, nil
}
