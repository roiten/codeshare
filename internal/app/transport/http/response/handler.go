package app_http_response

import (
	app_logger "codeshare/internal/app/logger"
	"encoding/json"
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
