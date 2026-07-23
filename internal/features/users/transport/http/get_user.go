package users_transport_http

import (
	"codeshare/internal/app/auth"
	app_logger "codeshare/internal/app/logger"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

type GetUserResponse struct {
	ID    int64    `json:"id"`
	Email string `json:"email"`
}

func (h *UsersHTTPHandler) GetCurrentUser(
	rw http.ResponseWriter,
	r *http.Request,
) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	id, err := auth.UserIDFromContext(ctx)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get authorized user")
		return
	}

	user, err := h.usersService.GetUserByID(ctx, id)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get user")
		return
	}

	response := GetUserResponse{
		ID:    user.ID,
		Email: user.Email,
	}

	responseHandler.JSONResponse(response, http.StatusOK)
}
