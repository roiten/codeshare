package app_errors

import "errors"

var (
	ErrNotFound           = errors.New("Not Found")
	ErrInvalidArgument    = errors.New("Invalid argument")
	ErrUnauthorized       = errors.New("Unauthorized")
	ErrConflict           = errors.New("Conflict")
	ErrInvalidCredentials = errors.New("Invalid Credentials")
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
