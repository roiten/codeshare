package app_errors

import "errors"

var (
	ErrNotFound           = errors.New("Not Found")
	ErrInvalidArgument    = errors.New("Invalid argument")
	ErrInternal           = errors.New("Internal Server Error")
	ErrBadRequest         = errors.New("Bad Request")
	ErrUnauthorized       = errors.New("Unauthorized")
	ErrForbidden          = errors.New("Forbidden")
	ErrConflict           = errors.New("Conflict")
	ErrValidation         = errors.New("Validation Error")
	ErrTimeout            = errors.New("Timeout")
	ErrTooManyRequests    = errors.New("Too Many Requests")
	ErrDatabaseError      = errors.New("Database Error")
	ErrInvalidCredentials = errors.New("Invalid Credentials")
	ErrAccessDenied       = errors.New("Access Denied")
	ErrResourceExpired    = errors.New("Resource Expired")
	ErrDuplicateEntry     = errors.New("Duplicate Entry")
	ErrInvalidInput       = errors.New("Invalid Input")
	ErrOperationFailed    = errors.New("Operation Failed")
	ErrServiceUnavailable = errors.New("Service Unavailable")
	ErrDeadlineExceeded   = errors.New("Deadline Exceeded")
	ErrCanceled           = errors.New("Canceled")
	ErrPermissionDenied   = errors.New("Permission Denied")
	ErrInvalidState       = errors.New("Invalid State")
	ErrDataCorruption     = errors.New("Data Corruption")
)
