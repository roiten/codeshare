package utils

import (
	"fmt"
	"regexp"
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
