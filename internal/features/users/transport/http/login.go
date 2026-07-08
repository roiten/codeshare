package users_transport_http

import (
	app_logger "codeshare/internal/app/logger"
	app_http_request "codeshare/internal/app/transport/http/request"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

type LoginRequest struct {
	Email    string `json:"email" validate:"required,min=3,max=30,email"`
	Password string `json:"password" validate:"required,min=3,max=100"`
}

func (h *UsersHTTPHandler) Login(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request LoginRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	user, err := h.usersService.Login(ctx, request.Email, request.Password)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to login")
		return
	}

	response, err := h.authDtoFromDomain(user)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to create access token")
		return
	}

	responseHandler.JSONResponse(response, http.StatusOK)
}
