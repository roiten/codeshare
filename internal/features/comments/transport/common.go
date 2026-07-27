package comments_transport

import (
	"codeshare/internal/app/auth"
	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_http_request "codeshare/internal/app/transport/http/request"
	app_http_response "codeshare/internal/app/transport/http/response"
	app_http_server "codeshare/internal/app/transport/http/server"
	"context"
	"net/http"
	"strconv"
)

type CommentsService interface {
	CreateComment(ctx context.Context, req domain.CreateComment) (domain.CommentResponse, error)
	GetCommentsByReviewID(ctx context.Context, reviewID int64) ([]domain.CommentResponse, error)
	GetCommentsByReviewPatchID(ctx context.Context, reviewPatchID int64) ([]domain.CommentResponse, error)
	UpdateComment(ctx context.Context, userID int64, req domain.UpdateComment) error
	DeleteComment(ctx context.Context, userID int64, commentID int64) error
}

type CommentsHTTPHandler struct {
	service CommentsService
}

func NewCommentsHTTPHandler(service CommentsService) *CommentsHTTPHandler {
	return &CommentsHTTPHandler{
		service: service,
	}
}

func (h *CommentsHTTPHandler) Routes() []app_http_server.Route {
	return []app_http_server.Route{
		{
			Method:  http.MethodPost,
			Path:    "/comment",
			Handler: h.CreateComment, // без withAuth
		},
		{
			Method:  http.MethodGet,
			Path:    "/comments/review/{reviewId}",
			Handler: h.GetCommentsByReviewID, // без withAuth
		},
		{
			Method:  http.MethodGet,
			Path:    "/comments/patch/{reviewPatchId}",
			Handler: h.GetCommentsByReviewPatchID, // без withAuth
		},
		{
			Method:  http.MethodPatch,
			Path:    "/comment/{commentId}",
			Handler: h.UpdateComment, // без withAuth
		},
		{
			Method:  http.MethodDelete,
			Path:    "/comment/{commentId}",
			Handler: h.DeleteComment, // без withAuth
		},
	}
}

type CreateCommentRequest struct {
	ReviewPatchID int64  `json:"reviewPatchId" validate:"required"`
	FromLine     int    `json:"fromLine" validate:"required,gte=0"`
	ToLine     int    `json:"toLine" validate:"required,gte=0"`
	FromChar     int    `json:"fromChar" validate:"required,gte=0"`
	ToChar     int    `json:"toChar" validate:"required,gte=0"`
	Text          string `json:"text" validate:"required,min=1,max=10000"`
}

func (h *CommentsHTTPHandler) CreateComment(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "unauthorized")
		return
	}

	var req CreateCommentRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &req); err != nil {
		responseHandler.ErrorResponse(err, "invalid request")
		return
	}

	domainReq := domain.CreateComment{
		ReviewPatchID: req.ReviewPatchID,
		AuthorID:      int64(userID),
		FromLine:     req.FromLine,
		ToLine:     req.ToLine,
		FromChar:     req.FromChar,
		ToChar:     req.ToChar,
		Text:          req.Text,
	}

	comment, err := h.service.CreateComment(ctx, domainReq)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to create comment")
		return
	}

	responseHandler.JSONResponse(comment, http.StatusCreated)
}

func (h *CommentsHTTPHandler) GetCommentsByReviewID(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	reviewID, err := strconv.ParseInt(r.PathValue("reviewId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "invalid review id")
		return
	}

	comments, err := h.service.GetCommentsByReviewID(ctx, reviewID)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get comments")
		return
	}

	responseHandler.JSONResponse(comments, http.StatusOK)
}

func (h *CommentsHTTPHandler) GetCommentsByReviewPatchID(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	reviewPatchID, err := strconv.ParseInt(r.PathValue("reviewPatchId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "invalid review patch id")
		return
	}

	comments, err := h.service.GetCommentsByReviewPatchID(ctx, reviewPatchID)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get comments")
		return
	}

	responseHandler.JSONResponse(comments, http.StatusOK)
}

type UpdateCommentRequest struct {
	Text string `json:"text" validate:"required,min=1,max=10000"`
}

func (h *CommentsHTTPHandler) UpdateComment(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "unauthorized")
		return
	}

	commentID, err := strconv.ParseInt(r.PathValue("commentId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "invalid comment id")
		return
	}

	var req UpdateCommentRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &req); err != nil {
		responseHandler.ErrorResponse(err, "invalid request")
		return
	}

	domainReq := domain.UpdateComment{
		ID:   commentID,
		Text: req.Text,
	}

	if err := h.service.UpdateComment(ctx, int64(userID), domainReq); err != nil {
		responseHandler.ErrorResponse(err, "failed to update comment")
		return
	}

	responseHandler.JSONResponse("Comment updated", http.StatusOK)
}

func (h *CommentsHTTPHandler) DeleteComment(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "unauthorized")
		return
	}

	commentID, err := strconv.ParseInt(r.PathValue("commentId"), 10, 64)
	if err != nil {
		responseHandler.ErrorResponse(err, "invalid comment id")
		return
	}

	if err := h.service.DeleteComment(ctx, int64(userID), commentID); err != nil {
		responseHandler.ErrorResponse(err, "failed to delete comment")
		return
	}

	responseHandler.JSONResponse("Comment deleted", http.StatusOK)
}