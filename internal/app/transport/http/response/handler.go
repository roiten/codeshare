package app_http_response

import (
	app_errors "codeshare/internal/app/errors"
	app_logger "codeshare/internal/app/logger"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
)

type HTTPResponseHandler struct {
	log *app_logger.Logger
	rw  http.ResponseWriter
}

func NewHTTPResponseHandler(log *app_logger.Logger, rw http.ResponseWriter) *HTTPResponseHandler {
	return &HTTPResponseHandler{
		log: log,
		rw:  rw,
	}
}

func (h *HTTPResponseHandler) ErrorResponse(err error, msg string) {
	var (
		statusCode int
	)

	switch {
	case errors.Is(err, app_errors.ErrInvalidArgument):
		statusCode = http.StatusBadRequest
		h.log.WithError(err).Warn(msg)

	case errors.Is(err, app_errors.ErrNotFound):
		statusCode = http.StatusNotFound
		h.log.WithError(err).Debug(msg)

	case errors.Is(err, app_errors.ErrConflict):
		statusCode = http.StatusConflict
		h.log.WithError(err).Warn(msg)

	case errors.Is(err, app_errors.ErrUnauthorized):
		statusCode = http.StatusUnauthorized
		h.log.WithError(err).Warn(msg)

	case errors.Is(err, app_errors.ErrInvalidCredentials):
		statusCode = http.StatusUnauthorized
		h.log.WithError(err).Warn(msg)

	default:
		statusCode = http.StatusInternalServerError
		h.log.WithError(err).Error(msg)
	}

	h.rw.WriteHeader(statusCode)
	response := map[string]string{
		"message": msg,
		"error":   err.Error(),
	}

	if err := json.NewEncoder(h.rw).Encode(response); err != nil {
		h.log.WithError(err).Error("write http response")
	}
}

func (h *HTTPResponseHandler) PanicResponse(p any, msg string) {
	statusCode := http.StatusInternalServerError
	err := fmt.Errorf("unexpected panic: %v", p)
	h.log.WithError(err).Error(msg)
	h.rw.WriteHeader(statusCode)

	response := map[string]string{
		"message": msg,
		"error":   err.Error(),
	}

	if err := json.NewEncoder(h.rw).Encode(response); err != nil {
		h.log.WithError(err).Error("write http response")
	}
}

func (h *HTTPResponseHandler) JSONResponse(
	responseBody any,
	statusCode int,
) {
	h.rw.WriteHeader(statusCode)

	if err := json.NewEncoder(h.rw).Encode(responseBody); err != nil {
		h.log.WithError(err).Error("write HTTP response")
	}
}
