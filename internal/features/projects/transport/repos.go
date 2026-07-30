package projects_transport

import (
	"codeshare/internal/app/auth"
	"context"
	"net/http"
	"strconv"

	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_request "codeshare/internal/app/transport/http/request"
	app_response "codeshare/internal/app/transport/http/response"
	app_http_server "codeshare/internal/app/transport/http/server"
)

type RepositoryService interface {
	CreateRepository(ctx context.Context, url string, userID int64) (domain.Repository, error)
	GetRepositoriesByOwnerID(ctx context.Context, ownerID int64) ([]domain.Repository, error)
	GetAccessibleRepositories(ctx context.Context, userID int64) ([]domain.RepositoryWithAccess, error)
	ChangeRepositoryAccess(ctx context.Context, req domain.ChangeRepositoryAccessRequest) error
	DeleteRepositoryAccess(ctx context.Context, repositoryID, userID int64) error
	GetRepositoryChannels(ctx context.Context, repositoryID int64) ([]domain.Channel, error)
	GetRepositoryUsers(ctx context.Context, repositoryID int64) ([]domain.GetRepositoryUsersResponse, error)
}

type RepositoriesHTTPHandler struct {
	log     *app_logger.Logger
	service RepositoryService
}

func NewRepositoriesHTTPHandler(
	log *app_logger.Logger,
	service RepositoryService,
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
			Path:    "/repository",
			Handler: h.CreateRep,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repositories/my",
			Handler: h.GetRepositories,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repositories/accessible",
			Handler: h.GetAccessibleRepositories,
		},
		{
			Method:  http.MethodPost,
			Path:    "/repository/access",
			Handler: h.SetRepositoryAccess,
		},
		{
			Method:  http.MethodDelete,
			Path:    "/repository/access",
			Handler: h.DeleteRepositoryAccess,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repository/channels/{repositoryId}",
			Handler: h.GetChannels,
		},
		{
			Method:  http.MethodPost,
			Path:    "/repository/channels/{repositoryId}",
			Handler: h.SetChannel,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repository/users/{repositoryId}",
			Handler: h.GetRepositoryUsers,
		},
	}
}

type CreateRepositoryRequest struct {
	URL string `json:"url" validate:"required,url"`
}

type CreateRepositoryResponse struct {
	ID        int64  `json:"id"`
	URL       string `json:"url"`
	CacheName string `json:"cacheName"`
}

func (h *RepositoriesHTTPHandler) CreateRep(
	w http.ResponseWriter,
	r *http.Request,
) {
	ctx := r.Context()

	responseHandler := app_response.NewHTTPResponseHandler(
		h.log,
		w,
	)

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "unauthorized")
		return
	}

	var request CreateRepositoryRequest

	if err := app_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to decode request")
		return
	}

	repository, err := h.service.CreateRepository(
		r.Context(),
		request.URL,
		userID,
	)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to clone repository")
		return
	}

	responseHandler.JSONResponse(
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
	CacheName string `json:"cacheName"`
}

func (h *RepositoriesHTTPHandler) GetRepositories(
	w http.ResponseWriter,
	r *http.Request,
) {
	ctx := r.Context()

	response := app_response.NewHTTPResponseHandler(
		h.log,
		w,
	)

	ownerID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		response.ErrorResponse(err, "unauthorized")
		return
	}

	repositories, err := h.service.GetRepositoriesByOwnerID(r.Context(), ownerID)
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

func (h *RepositoriesHTTPHandler) GetAccessibleRepositories(
	w http.ResponseWriter,
	r *http.Request,
) {
	ctx := r.Context()
	response := app_response.NewHTTPResponseHandler(h.log, w)

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		response.ErrorResponse(err, "unauthorized")
		return
	}
	repositories, err := h.service.GetAccessibleRepositories(ctx, userID)
	if err != nil {
		response.ErrorResponse(err, "failed to get repositories")
		return
	}

	response.JSONResponse(repositories, http.StatusOK)
}

func (h *RepositoriesHTTPHandler) SetRepositoryAccess(w http.ResponseWriter, r *http.Request) {
	response := app_response.NewHTTPResponseHandler(h.log, w)

	ctx := r.Context()
	_, err := auth.UserIDFromContext(ctx)
	if err != nil {
		response.ErrorResponse(err, "unauthorized")
		return
	}

	var request domain.ChangeRepositoryAccessRequest

	if err := app_request.DecodeAndValidateRequest(r, &request); err != nil {
		response.ErrorResponse(err, "failed to decode request")
		return
	}

	err = h.service.ChangeRepositoryAccess(
		ctx,
		request,
	)
	if err != nil {
		response.ErrorResponse(err, "failed to change repository access")
		return
	}

	response.JSONResponse(
		"Success",
		http.StatusOK,
	)
}

func (h *RepositoriesHTTPHandler) DeleteRepositoryAccess(w http.ResponseWriter, r *http.Request) {}

func (h *RepositoriesHTTPHandler) SetChannel(
	w http.ResponseWriter,
	r *http.Request,
) {
	responseHandler := app_response.NewHTTPResponseHandler(h.log, w)

	// request =

	// err = h.service.SetRepositoryChannel(r.Context(), request)
	// if err != nil {
		// responseHandler.ErrorResponse(err, "failed to change channel")
		// return
	// }

	responseHandler.JSONResponse("Success", http.StatusOK)
}

func (h *RepositoriesHTTPHandler) GetChannels(
	w http.ResponseWriter,
	r *http.Request,
) {
	responseHandler := app_response.NewHTTPResponseHandler(h.log, w)

	repositoryID, err := strconv.ParseInt(r.PathValue("repositoryId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "invalid repository id")
		return
	}

	channels, err := h.service.GetRepositoryChannels(r.Context(), repositoryID)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get channels")
		return
	}

	responseHandler.JSONResponse(channels, http.StatusOK)
}

func (h *RepositoriesHTTPHandler) GetRepositoryUsers(
	w http.ResponseWriter,
	r *http.Request,
) {
	responseHandler := app_response.NewHTTPResponseHandler(h.log, w)

	repositoryID, err := strconv.ParseInt(r.PathValue("repositoryId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "invalid repository id")
		return
	}

	users, err := h.service.GetRepositoryUsers(r.Context(), repositoryID)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get repository users")
		return
	}

	responseHandler.JSONResponse(users, http.StatusOK)
}
