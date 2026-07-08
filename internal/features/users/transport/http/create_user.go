package users_transport_http

import (
	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_http_request "codeshare/internal/app/transport/http/request"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

type CreateUserRequest struct {
	Nickname string  `json:"nickname" validate:"required,min=3,max=30"`
	Email    *string `json:"email" validate:"omitempty,min=3,max=30,email"`
	Password string  `json:"password" validate:"required,min=3,max=100"`
}

type CreateUserResponse struct {
	ID       int     `json:"id"`
	Nickname string  `json:"nickname"`
	Email    *string `json:"email"`
	Password string  `json:"password"`
}

func (h *UsersHTTPHandler) CreateUser(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request CreateUserRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	domainUser := createUserDomainFromDTO(request)
	domainUser, err := h.usersService.CreateUser(ctx, domainUser)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to create user")
		return
	}

	response := createUserDtoFromDomain(domainUser)
	responseHandler.JSONResponse(response, http.StatusCreated)
}

func createUserDomainFromDTO(dto CreateUserRequest) domain.User {
	return domain.NewUserUninit(dto.Nickname, dto.Email)
}

func createUserDtoFromDomain(dto domain.User) CreateUserResponse {
	return CreateUserResponse{
		ID:       dto.ID,
		Nickname: dto.Nickname,
		Email:    dto.Email,
	}
}
