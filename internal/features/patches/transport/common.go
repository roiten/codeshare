package patches_transport

import (
	"context"
	"net/http"
	"strconv"

	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_response "codeshare/internal/app/transport/http/response"
	app_http_server "codeshare/internal/app/transport/http/server"
)

type PatchesService interface {
	GetPatches(
		ctx context.Context,
		repositoryID int64,
	) ([]domain.Patch, error)
	// GetPatchChunk(ctx context.Context, repositoryID int64, patchHash string, page, pageSize int) (domain.ChunkedPatchDetails, error)
	GetPatch(ctx context.Context, repositoryID int64, patchHash string) (domain.PatchDetails, error)
	GetFile(ctx context.Context, repositoryID int64, file string) (string, error)
}

type PatchesHTTPHandler struct {
	log     *app_logger.Logger
	service PatchesService
}

func NewPatchesHTTPHandler(
	log *app_logger.Logger,
	service PatchesService,
) *PatchesHTTPHandler {
	return &PatchesHTTPHandler{
		log:     log,
		service: service,
	}
}

func (h *PatchesHTTPHandler) Routes() []app_http_server.Route {
	return []app_http_server.Route{
		{
			Method:  http.MethodGet,
			Path:    "/repository/patches/{repositoryId}",
			Handler: h.GetPatches,
		},
		{
			Method:  http.MethodGet,
			Path:    "/repository/patches/{repositoryId}/{patchHash}",
			Handler: h.GetPatch,
		},
		{
			Method:  http.MethodGet,
			Path:    "/file/{file}/repository/{repositoryId}",
			Handler: h.GetFile,
		},
		// 		{
		// 	Method:  http.MethodGet,
		// 	Path:    "/repository/patches/{repositoryId}/{patchHash}/chunk",
		// 	Handler: h.GetPatchChunk,
		// },
	}
}

type PatchResponse struct {
	Hash      string   `json:"hash"`
	Authors   []string `json:"authors"`
	Message   string   `json:"message"`
	Timestamp string   `json:"timestamp,omitempty"`
}

func (h *PatchesHTTPHandler) GetPatches(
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

func (h *PatchesHTTPHandler) GetPatch(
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

	patchHash := r.PathValue("patchHash")

	result, err := h.service.GetPatch(
		r.Context(),
		repositoryID,
		patchHash,
	)
	if err != nil {
		response.ErrorResponse(err, "failed to get patch")
		return
	}

	response.JSONResponse(
		result,
		http.StatusOK,
	)
}

func (h *PatchesHTTPHandler) GetFile(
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

// func (h *PatchesHTTPHandler) GetPatchChunk(
// 	w http.ResponseWriter,
// 	r *http.Request,
// ) {
// 	response := app_response.NewHTTPResponseHandler(h.log, w)

// 	repositoryID, err := strconv.ParseInt(r.PathValue("repositoryId"), 10, 64)
// 	if err != nil {
// 		response.ErrorResponse(err, "invalid repository id")
// 		return
// 	}

// 	patchHash := r.PathValue("patchHash")
	
// 	page, err := strconv.Atoi(r.URL.Query().Get("page"))
// 	if err != nil || page < 0 {
// 		page = 0
// 	}
	
// 	pageSize, err := strconv.Atoi(r.URL.Query().Get("pageSize"))
// 	if err != nil || pageSize <= 0 {
// 		pageSize = 10 
// 	}
	
// 	if pageSize > 100 {
// 		pageSize = 100
// 	}

// 	result, err := h.service.GetPatchChunk(
// 		r.Context(),
// 		repositoryID,
// 		patchHash,
// 		page,
// 		pageSize,
// 	)
// 	if err != nil {
// 		response.ErrorResponse(err, "failed to get patch chunk")
// 		return
// 	}

// 	response.JSONResponse(result, http.StatusOK)
// }