package app_errors

import "errors"

var (
	ErrNotFound           = errors.New("not found")
	ErrInvalidArgument    = errors.New("invalid argument")
	ErrUnauthorized       = errors.New("unauthorized")
	ErrConflict           = errors.New("conflict")
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrBadRequest         = errors.New("bad request")
	ErrNotImplemented     = errors.New("not implemented")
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

func NewNotFound(message string) error {
	return withMessage{
		message: message,
		target:  ErrNotFound,
	}
}

func NewConflict(message string) error {
	return withMessage{
		message: message,
		target:  ErrConflict,
	}
}

func NewBadRequest(message string) error {
	return withMessage{
		message: message,
		target:  ErrBadRequest,
	}
}

func NewInvalidArgument(message string) error {
	return withMessage{
		message: message,
		target:  ErrInvalidArgument,
	}
}

func NewNotImplemented(message string) error {
	return withMessage{
		message: message,
		target:  ErrNotImplemented,
	}
}
