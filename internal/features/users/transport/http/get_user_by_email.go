package users_transport_http

import (
	app_logger "codeshare/internal/app/logger"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

func (h *UsersHTTPHandler) GetUserByEmail(
	rw http.ResponseWriter,
	r *http.Request,
) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	email := r.PathValue("email")

	user, err := h.usersService.GetUserByEmail(ctx, email)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to get user")
		return
	}

	response := GetUserResponse{
		ID:       user.ID,
		Nickname: user.Nickname,
		Email:    user.Email,
	}

	responseHandler.JSONResponse(response, http.StatusOK)
}
