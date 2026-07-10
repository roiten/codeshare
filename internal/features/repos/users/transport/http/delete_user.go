package repos_transport_http

import (
	"codeshare/internal/app/auth"
	app_logger "codeshare/internal/app/logger"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

func (h *UsersHTTPHandler) DeleteUser(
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

	err = h.usersService.DeleteUser(ctx, id)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to delete user")
		return
	}

	responseHandler.JSONResponse(nil, http.StatusOK)
}
