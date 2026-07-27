package utils

import (
	"codeshare/internal/app/domain"
	"errors"
	"fmt"
	"regexp"
	"strings"
)

type CacheName struct {
	User    string
	Project string
}

func GetCacheNameByURL(url string) (CacheName, error) {
	re := regexp.MustCompile(`nest\.pijul\.com/([^/]+)/([^/]+)`)
	matches := re.FindStringSubmatch(url)
	if len(matches) < 3 {
		return CacheName{}, fmt.Errorf("url should be like: nest.pijul.com/user/repository-name")
	}

	author := matches[1]
	repo := matches[2]

	return CacheName{
		User:    author,
		Project: repo,
	}, nil
}

func ParseChannels(output string) ([]domain.Channel, error) {
	if output == "" {
		return nil, errors.New("empty output")
	}

	lines := strings.Split(output, "\n")
	var channels []domain.Channel

	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" {
			continue
		}

		isActive := false
		name := trimmed

		if strings.HasPrefix(trimmed, "*") {
			isActive = true
			name = strings.TrimPrefix(trimmed, "*")
			name = strings.TrimSpace(name)
		}

		parts := strings.Fields(name)
		if len(parts) > 0 {
			name = parts[0]
		}

		if name != "" {
			channels = append(channels, domain.Channel{
				Name:     name,
				IsActive: isActive,
			})
		}
	}

	if len(channels) == 0 {
		return nil, errors.New("no channels found")
	}

	return channels, nil
}
