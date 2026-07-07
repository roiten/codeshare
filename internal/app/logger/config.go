package app_logger

import (
	"fmt"
	"os"
)

type Config struct {
	Level  string
	Folder string
}

func NewConfig() (Config, error) {
	level := os.Getenv("LOGGER_LEVEL")
	if level == "" {
		level = "INFO"
	}

	folder := os.Getenv("LOG_FOLDER")
	if folder == "" {
		folder = "logs"
	}

	return Config{Level: level, Folder: folder}, nil
}

func NewConfigMust() Config {
	cfg, err := NewConfig()
	if err != nil {
		panic(fmt.Errorf("config error: %w", err))
	}
	return cfg
}
