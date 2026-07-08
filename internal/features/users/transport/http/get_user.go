package users_transport_http

import (
	app_logger "codeshare/internal/app/logger"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
	"strconv"
)

type GetUserResponse struct {
	ID       int     `json:"id"`
	Nickname string  `json:"nickname"`
	Email    *string `json:"email"`
}

func (h *UsersHTTPHandler) GetUserByID(
	rw http.ResponseWriter,
	r *http.Request,
) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		responseHandler.ErrorResponse(err, "invalid user id")
		return
	}

	user, err := h.usersService.GetUserByID(ctx, id)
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
