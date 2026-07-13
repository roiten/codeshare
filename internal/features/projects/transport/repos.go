package projects_transport

import (
	"context"
	"net/http"

	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	app_logger "codeshare/internal/app/logger"
	app_request "codeshare/internal/app/transport/http/request"
	app_response "codeshare/internal/app/transport/http/response"
	app_http_server "codeshare/internal/app/transport/http/server"

	service_repositories "codeshare/internal/features/projects/service"
)

type RepositoriesService interface {
	CreateRep(
		ctx context.Context,
		req service_repositories.CreateRepositoryRequest,
	) (domain.Repository, error)

	GetRepositories(
		ctx context.Context,
		owner string,
	) ([]domain.Repository, error)

	GetAllRepositories(
		ctx context.Context,
	) ([]domain.Repository, error)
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
			Path:    "/repositories",
			Handler: h.GetRepositories,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repositories/all",
			Handler: h.GetAllRepositories,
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
		service_repositories.CreateRepositoryRequest{URL: request.URL},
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

type GetRepositoriesResponse struct {
	ID        int64  `json:"id"`
	URL       string `json:"url"`
	CacheName string `json:"cache_name"`
}

func (h *RepositoriesHTTPHandler) GetRepositories(
	w http.ResponseWriter,
	r *http.Request,
) {
	response := app_response.NewHTTPResponseHandler(
		h.log,
		w,
	)

	owner := r.URL.Query().Get("owner")
	if owner == "" {
		response.ErrorResponse(
			app_errors.ErrInvalidArgument,
			"owner query parameter is required",
		)
		return
	}

	repositories, err := h.service.GetRepositories(r.Context(), owner)
	if err != nil {
		response.ErrorResponse(err, "failed to get repositories")
		return
	}

	result := make([]GetRepositoriesResponse, 0, len(repositories))
	for _, repo := range repositories {
		result = append(result, GetRepositoriesResponse{
			ID:        repo.ID,
			URL:       repo.URL,
			CacheName: repo.CacheName,
		})
	}

	response.JSONResponse(result, http.StatusOK)
}

func (h *RepositoriesHTTPHandler) GetAllRepositories(
	w http.ResponseWriter,
	r *http.Request,
) {
	response := app_response.NewHTTPResponseHandler(h.log, w)

	repositories, err := h.service.GetAllRepositories(r.Context())
	if err != nil {
		response.ErrorResponse(err, "failed to get repositories")
		return
	}

	result := make([]GetRepositoriesResponse, 0, len(repositories))
	for _, repo := range repositories {
		result = append(result, GetRepositoriesResponse{
			ID:        repo.ID,
			URL:       repo.URL,
			CacheName: repo.CacheName,
		})
	}

	response.JSONResponse(result, http.StatusOK)
}
