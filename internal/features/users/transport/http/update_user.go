package users_transport_http

import (
	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_http_request "codeshare/internal/app/transport/http/request"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

type UpdateUserRequest struct {
	ID       int     `json:"id" validate:"required"`
	Nickname string  `json:"nickname" validate:"required,min=3,max=30"`
	Email    *string `json:"email" validate:"omitempty,min=3,max=30,email"`
}

type UpdateUserResponse struct {
	ID       int     `json:"id"`
	Nickname string  `json:"nickname"`
	Email    *string `json:"email"`
}

func (h *UsersHTTPHandler) UpdateUser(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request UpdateUserRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	domainUser := updateUserDomainFromDTO(request)
	domainUser, err := h.usersService.UpdateUser(ctx, domainUser)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to update user")
		return
	}

	response := updateUserDtoFromDomain(domainUser)
	responseHandler.JSONResponse(response, http.StatusOK)
}

func updateUserDomainFromDTO(dto UpdateUserRequest) domain.User {
	return domain.NewUser(dto.ID, dto.Nickname, dto.Email)

}

func updateUserDtoFromDomain(dto domain.User) UpdateUserResponse {
	return UpdateUserResponse{
		ID:       dto.ID,
		Nickname: dto.Nickname,
		Email:    dto.Email,
	}
}
