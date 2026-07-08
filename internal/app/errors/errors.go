package app_errors

import "errors"

var (
	ErrNotFound           = errors.New("not found")
	ErrInvalidArgument    = errors.New("invalid argument")
	ErrUnauthorized       = errors.New("unauthorized")
	ErrConflict           = errors.New("conflict")
	ErrInvalidCredentials = errors.New("invalid credentials")
)

type withMessage struct {
	message string
	target  error
}

func (e withMessage) Error() string {
	return e.message
}

func (e withMessage) Unwrap() error {
	return e.target
}

func NewConflict(message string) error {
	return withMessage{
		message: message,
		target:  ErrConflict,
	}
}
