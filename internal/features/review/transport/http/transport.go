package review_transport

import (
	"codeshare/internal/app/auth"
	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_http_request "codeshare/internal/app/transport/http/request"
	app_http_response "codeshare/internal/app/transport/http/response"
	app_http_server "codeshare/internal/app/transport/http/server"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
)

type ReviewsHTTPHandler struct {
	ReviewService ReviewService
}

type ReviewService interface {
	CreateReview(ctx context.Context, review domain.ReviewRequest) (domain.ReviewRequest, error)
	GetReviewById(ctx context.Context, reviewId int64) (domain.ReviewResponse, error)
	AddPatchToReview(ctx context.Context, reviewPatch domain.ReviewPatch) error
	SetReviewStatus(ctx context.Context, reviewId int64, status string) error
	GetPatchesOnReview(ctx context.Context, reviewId int64) ([]domain.ReviewPatch, error)
	GetReviewsForReviewerById(ctx context.Context, reviewerId int64) ([]domain.ReviewResponse, error)
	GetMyReviews(ctx context.Context, userId int64) ([]domain.ReviewResponse, error)
}

func NewReviesHTTPHandler(ReviewService ReviewService) *ReviewsHTTPHandler {
	return &ReviewsHTTPHandler{
		ReviewService: ReviewService,
	}
}

func (h *ReviewsHTTPHandler) Routes() []app_http_server.Route {
	return []app_http_server.Route{
		{
			Method:  http.MethodPost,
			Path:    "/review",
			Handler: h.CreateReview,
		},
		{
			Method:  http.MethodGet,
			Path:    "/review/{reviewId}",
			Handler: h.GetReviewById,
		},
		{
			Method:  http.MethodPost,
			Path:    "/patch",
			Handler: h.AddPatchToReview,
		},
		{
			Method:  http.MethodGet,
			Path:    "/review/patches/{reviewId}",
			Handler: h.GetPatchById,
		},
		{
			Method:  http.MethodGet,
			Path:    "/reviewer/{reviewerId}",
			Handler: h.GetReviewsByReviewerId,
		},
		{
			Method:  http.MethodPatch,
			Path:    "/status/review/{reviewId}",
			Handler: h.SetReviewStatus,
		},
		{
			Method:  http.MethodGet,
			Path:    "/reviews/my",
			Handler: h.GetMyReviews,
		},
	}
}

// func (h *ReviewsHTTPHandler) withAuth(handler http.HandlerFunc) http.HandlerFunc {
// 	return func(rw http.ResponseWriter, r *http.Request) {
// 		h.authMiddleware(handler).ServeHTTP(rw, r)
// 	}
// }

type CreateReviewRequest struct {
	Title        string `json:"title" validate:"required,min=3,max=60"`
	AssignedId   int64  `json:"assignedId" validate:"required"`
	RepositoryId int64  `json:"repositoryId" validate:"required"`
	PijulChannel string `json:"pijulChannel"`
}

func (h *ReviewsHTTPHandler) CreateReview(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request CreateReviewRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	userId, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get authorized user")
		return
	}

	domainReviewRequest := createReviewDomainFromDTO(request, userId)
	domainReviewRequestCreated, err := h.ReviewService.CreateReview(ctx, domainReviewRequest)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to create review request")
		return
	}

	responseHandler.JSONResponse(domainReviewRequestCreated, http.StatusCreated)
}

func createReviewDomainFromDTO(dto CreateReviewRequest, userId int64) domain.ReviewRequest {
	return domain.NewReviewRequest(
		-1,
		dto.Title,
		dto.AssignedId,
		dto.RepositoryId,
		dto.PijulChannel,
		userId,
	)
}

func (h *ReviewsHTTPHandler) GetReviewById(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	reviewId, err := strconv.ParseInt(r.PathValue("reviewId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to parse reviewId")
		return
	}

	review, err := h.ReviewService.GetReviewById(ctx, reviewId)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get review")
		return
	}

	responseHandler.JSONResponse(review, http.StatusOK)
}

func (h *ReviewsHTTPHandler) SetReviewStatus(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	reviewId, err := strconv.ParseInt(r.PathValue("reviewId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to parse reviewId")
		return
	}

	var status string
	if err := json.NewDecoder(r.Body).Decode(&status); err != nil {
		responseHandler.ErrorResponse(err, "invalid request body")
		return
	}

	validStatuses := map[string]bool{"open": true, "answered": true, "closed": true, "in_progress": true}
	if !validStatuses[status] {
		responseHandler.ErrorResponse(
			fmt.Errorf("invalid status: must be one of open, answered, closed"),
			"validation failed",
		)
		return
	}

	err = h.ReviewService.SetReviewStatus(ctx, reviewId, status)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to update review status")
		return
	}

	responseHandler.JSONResponse("Success", http.StatusOK)
}

type AddPatchRequest struct {
	PatchHash       string `json:"patchHash" validate:"required"`
	ReviewRequestId int64  `json:"reviewRequestId" validate:"required"`
}

func (h *ReviewsHTTPHandler) AddPatchToReview(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request AddPatchRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	domainPatchRequest := domain.ReviewPatch{
		ReviewPatchId:   -1,
		PatchHash:       request.PatchHash,
		ReviewRequestId: request.ReviewRequestId,
	}

	err := h.ReviewService.AddPatchToReview(ctx, domainPatchRequest)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to add patch to review")
		return
	}

	responseHandler.JSONResponse("Success", http.StatusOK)
}

func (h *ReviewsHTTPHandler) GetPatchById(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	reviewId, err := strconv.ParseInt(r.PathValue("reviewId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to parse reviewId")
		return
	}

	reviewPatches, err := h.ReviewService.GetPatchesOnReview(ctx, reviewId)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get review")
		return
	}

	responseHandler.JSONResponse(reviewPatches, http.StatusOK)
}

func (h *ReviewsHTTPHandler) GetReviewsByReviewerId(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	reviewerId, err := strconv.ParseInt(r.PathValue("reviewerId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to parse reviewerId")
		return
	}

	reviews, err := h.ReviewService.GetReviewsForReviewerById(ctx, reviewerId)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get review")
		return
	}

	responseHandler.JSONResponse(reviews, http.StatusOK)
}

func (h *ReviewsHTTPHandler) GetMyReviews(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "unauthorized")
		return
	}

	reviews, err := h.ReviewService.GetMyReviews(ctx, userID)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get review")
		return
	}

	responseHandler.JSONResponse(reviews, http.StatusOK)
}
