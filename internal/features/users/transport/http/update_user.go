package users_transport_http

import (
	"codeshare/internal/app/auth"
	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_http_request "codeshare/internal/app/transport/http/request"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

type ChangePasswordRequest struct {
	OldPassword string `json:"oldPassword" validate:"required,min=3,max=100"`
	NewPassword string `json:"newPassword" validate:"required,min=3,max=100"`
}

func (h *UsersHTTPHandler) ChangePassword(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request ChangePasswordRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get authorized user")
		return
	}

	err = h.usersService.ChangePassword(
		ctx,
		domain.NewChangePassword(
			userID,
			request.OldPassword,
			request.NewPassword,
		),
	)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to change password")
		return
	}

	rw.WriteHeader(http.StatusNoContent)
}

type UpdateEmailRequest struct {
	Email string `json:"email" validate:"required,min=3,max=30,email"`
}

type UpdateEmailResponse struct {
	ID    int64    `json:"id"`
	Email string `json:"email"`
}

func (h *UsersHTTPHandler) UpdateEmail(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request UpdateEmailRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	userID, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get authorized user")
		return
	}

	user, err := h.usersService.UpdateEmail(
		ctx,
		domain.NewUpdateEmail(
			userID,
			request.Email,
		),
	)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to update email")
		return
	}

	responseHandler.JSONResponse(UpdateEmailResponse{
		ID:    user.ID,
		Email: user.Email,
	}, http.StatusOK)
}
