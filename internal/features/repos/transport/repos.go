package transport_repositories

import (
	"context"
	"net/http"
	"strconv"

	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_request "codeshare/internal/app/transport/http/request"
	app_response "codeshare/internal/app/transport/http/response"
	app_http_server "codeshare/internal/app/transport/http/server"

	service_repositories "codeshare/internal/features/repos/service"
)

type RepositoriesService interface {
	CreateRep(
		ctx context.Context,
		req service_repositories.CreateRepositoryRequest,
	) (domain.Repository, error)

	GetPatches(
		ctx context.Context,
		repositoryID int64,
	) ([]domain.Patch, error)
}

type RepositoriesHTTPHandler struct {
	log     *app_logger.Logger
	service RepositoriesService
}

func NewRepositoriesHTTPHandler(
	log *app_logger.Logger,
	service RepositoriesService,
) *RepositoriesHTTPHandler {

	return &RepositoriesHTTPHandler{
		log:     log,
		service: service,
	}
}

func (h *RepositoriesHTTPHandler) Routes() []app_http_server.Route {
	return []app_http_server.Route{
		{
			Method:  http.MethodPost,
			Path:    "/repositories",
			Handler: h.CreateRep,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repository/patches/{repositoryId}",
			Handler: h.GetPatches,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repositories",
			Handler: h.GetRepositories,
		},
	}
}

type CreateRepositoryRequest struct {
	URL string `json:"url" validate:"required,url"`
}

type CreateRepositoryResponse struct {
	ID        int64  `json:"id"`
	URL       string `json:"url"`
	CacheName string `json:"cache_name"`
}

func (h *RepositoriesHTTPHandler) CreateRep(
	w http.ResponseWriter,
	r *http.Request,
) {

	response := app_response.NewHTTPResponseHandler(
		h.log,
		w,
	)

	var request CreateRepositoryRequest

	if err := app_request.DecodeAndValidateRequest(r, &request); err != nil {
		response.ErrorResponse(err, "failed to decode request")
		return
	}

	repository, err := h.service.CreateRep(
		r.Context(),
		service_repositories.CreateRepositoryRequest{
			ID:        1,
			URL:       request.URL,
			CacheName: "1",
		},
	)
	if err != nil {
		response.ErrorResponse(err, "failed to clone repository")
		return
	}

	response.JSONResponse(
		CreateRepositoryResponse{
			ID:        repository.ID,
			URL:       repository.URL,
			CacheName: repository.CacheName,
		},
		http.StatusCreated,
	)
}

type PatchResponse struct {
	Hash      string   `json:"hash"`
	Authors   []string `json:"authors"`
	Message   string   `json:"message"`
	Timestamp string   `json:"timestamp,omitempty"`
}

func (h *RepositoriesHTTPHandler) GetPatches(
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

	patches, err := h.service.GetPatches(
		r.Context(),
		repositoryID,
	)
	if err != nil {
		response.ErrorResponse(err, "failed to get repository patches")
		return
	}

	result := make([]PatchResponse, 0, len(patches))

	for _, patch := range patches {

		result = append(result, PatchResponse{
			Hash:      patch.Hash,
			Authors:   patch.Authors,
			Message:   patch.Message,
			Timestamp: patch.Timestamp.String(),
		})

	}

	response.JSONResponse(
		result,
		http.StatusOK,
	)
}

type GetRepositoriesResponse struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

func (h *RepositoriesHTTPHandler) GetRepositories(
	w http.ResponseWriter,
	r *http.Request,
) {

	response := app_response.NewHTTPResponseHandler(
		h.log,
		w,
	)

	response.JSONResponse(
		GetRepositoriesResponse{
			ID:   1,
			Name: "codeshare-mvp0",
		},
		http.StatusOK,
	)
}
