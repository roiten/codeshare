package files_transport

import (
	"codeshare/internal/app/domain"
	"context"
	"net/http"
	"strconv"

	app_logger "codeshare/internal/app/logger"
	app_response "codeshare/internal/app/transport/http/response"
	app_http_server "codeshare/internal/app/transport/http/server"
)

type FilesService interface {
	GetFile(ctx context.Context, repositoryID int64, file string) (string, error)
	GetProjectStructure(ctx context.Context, repositoryID int64) ([]domain.FileItem, error)
}

type FilesHTTPHandler struct {
	log     *app_logger.Logger
	service FilesService
}

func NewFilesHTTPHandler(
	log *app_logger.Logger,
	service FilesService,
) *FilesHTTPHandler {
	return &FilesHTTPHandler{
		log:     log,
		service: service,
	}
}

func (h *FilesHTTPHandler) Routes() []app_http_server.Route {
	return []app_http_server.Route{
		{
			Method:  http.MethodGet,
			Path:    "/file/{file}/repository/{repositoryId}",
			Handler: h.GetFile,
		},
		{
			Method:  http.MethodGet,
			Path:    "/project/structure/{repositoryId}",
			Handler: h.GetProjectStructure,
		},
	}
}

func (h *FilesHTTPHandler) GetFile(
	w http.ResponseWriter,
	r *http.Request,
) {
	response := app_response.NewHTTPResponseHandler(
		h.log,
		w,
	)

	repositoryID, err := strconv.ParseInt(
		r.PathValue("repositoryId"),
		10,
		64,
	)
	if err != nil {
		response.ErrorResponse(err, "invalid repository id")
		return
	}

	file := r.PathValue("file")

	result, err := h.service.GetFile(
		r.Context(),
		repositoryID,
		file,
	)
	if err != nil {
		response.ErrorResponse(err, "failed to get file")
		return
	}

	response.JSONResponse(
		result,
		http.StatusOK,
	)
}

func (h *FilesHTTPHandler) GetProjectStructure(
	w http.ResponseWriter,
	r *http.Request,
) {
	response := app_response.NewHTTPResponseHandler(h.log, w)

	repositoryID, err := strconv.ParseInt(r.PathValue("repositoryId"), 10, 64)
	if err != nil {
		response.ErrorResponse(err, "invalid repository id")
		return
	}

	result, err := h.service.GetProjectStructure(r.Context(), repositoryID)
	if err != nil {
		response.ErrorResponse(err, "failed to get project structure")
		return
	}

	response.JSONResponse(result, http.StatusOK)
}
