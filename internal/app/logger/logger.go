package app_logger

import (
	"context"
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type Logger struct {
	*log.Logger
	level  string
	file   *os.File
	fields []string
}

const (
	LevelDebug = 1
	LevelInfo  = 2
	LevelWarn  = 3
	LevelError = 4
)

func (lgr *Logger) getLevel() int {
	switch lgr.level {
	case "DEBUG":
		return LevelDebug
	case "INFO":
		return LevelInfo
	case "WARN":
		return LevelWarn
	case "ERROR":
		return LevelError
	default:
		return LevelInfo
	}
}

func FromContext(ctx context.Context) *Logger {
	log, ok := ctx.Value("log").(*Logger)
	if !ok {
		panic("no logger in context")
	}

	return log
}

func NewLogger(cfg Config) (*Logger, error) {
	if err := os.MkdirAll(cfg.Folder, 0755); err != nil {
		return nil, fmt.Errorf("mkdir: %w", err)
	}

	timestamp := time.Now().UTC().Format("2006-01-02T15-04-05")
	logPath := filepath.Join(cfg.Folder, fmt.Sprintf("%s.log", timestamp))

	file, err := os.OpenFile(logPath, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0644)
	if err != nil {
		return nil, fmt.Errorf("open file: %w", err)
	}

	multi := io.MultiWriter(file, os.Stdout)
	lgr := log.New(multi, "", log.Ldate|log.Ltime|log.LUTC)

	return &Logger{
		Logger: lgr,
		level:  cfg.Level,
		file:   file,
		fields: []string{},
	}, nil
}

func (lgr *Logger) shouldLog(msgLevel int) bool {
	return msgLevel >= lgr.getLevel()
}

func (lgr *Logger) formatFields() string {
	if len(lgr.fields) == 0 {
		return ""
	}
	return " " + strings.Join(lgr.fields, " ")
}

func (lgr *Logger) logMessage(level string, msgLevel int, v ...interface{}) {
	if !lgr.shouldLog(msgLevel) {
		return
	}

	prefix := fmt.Sprintf("[%s]", level)
	fields := lgr.formatFields()
	message := fmt.Sprint(v...)

	lgr.Logger.Println(prefix + fields + " " + message)
}

func (lgr *Logger) Debug(v ...interface{}) {
	lgr.logMessage("DEBUG", LevelDebug, v...)
}

func (lgr *Logger) Info(v ...interface{}) {
	lgr.logMessage("INFO", LevelInfo, v...)
}

func (lgr *Logger) Warn(v ...interface{}) {
	lgr.logMessage("WARN", LevelWarn, v...)
}

func (lgr *Logger) Error(v ...interface{}) {
	lgr.logMessage("ERROR", LevelError, v...)
}

func (lgr *Logger) Close() error {
	return lgr.file.Close()
}

func (lgr *Logger) With(fields ...interface{}) *Logger {
	var fieldStrs []string

	for i := 0; i < len(fields); i += 2 {
		if i+1 < len(fields) {
			key := fmt.Sprint(fields[i])
			value := fmt.Sprint(fields[i+1])
			fieldStrs = append(fieldStrs, fmt.Sprintf("%s=%s", key, value))
		}
	}

	newLogger := &Logger{
		Logger: lgr.Logger,
		level:  lgr.level,
		file:   lgr.file,
		fields: append(lgr.fields, fieldStrs...),
	}

	return newLogger
}

func (lgr *Logger) WithError(err error) *Logger {
	if err != nil {
		return lgr.With("error", err.Error())
	}
	return lgr
}
