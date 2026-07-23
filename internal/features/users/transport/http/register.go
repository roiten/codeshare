package users_transport_http

import (
	"codeshare/internal/app/domain"
	app_logger "codeshare/internal/app/logger"
	app_http_request "codeshare/internal/app/transport/http/request"
	app_http_response "codeshare/internal/app/transport/http/response"
	"net/http"
)

type RegisterRequest struct {
	Email    string  `json:"email" validate:"omitempty,min=3,max=30,email"`
	Password *string `json:"password" validate:"required,min=3,max=100"`
}

type AuthResponse struct {
	ID          int64    `json:"id"`
	Email       string `json:"email"`
	AccessToken string `json:"accessToken"`
}

func (h *UsersHTTPHandler) Register(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)
	responseHandler := app_http_response.NewHTTPResponseHandler(log, rw)

	var request RegisterRequest
	if err := app_http_request.DecodeAndValidateRequest(r, &request); err != nil {
		responseHandler.ErrorResponse(err, "failed to validate and decode HTTP request")
		return
	}

	domainUser := createUserDomainFromDTO(request)
	domainUserCreated, err := h.usersService.CreateUser(ctx, domainUser)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to create user")
		return
	}

	response, err := h.authDtoFromDomain(domainUserCreated)
	if err != nil {
		responseHandler.ErrorResponse(err, "failed to create access token")
		return
	}

	responseHandler.JSONResponse(response, http.StatusCreated)
}

func createUserDomainFromDTO(dto RegisterRequest) domain.CreateUser {
	return domain.NewCreateUser(
		dto.Email,
		*dto.Password,
	)
}

func (h *UsersHTTPHandler) authDtoFromDomain(dto domain.User) (AuthResponse, error) {
	token, err := h.tokenManager.NewAccessToken(dto.ID)
	if err != nil {
		return AuthResponse{}, err
	}

	return AuthResponse{
		ID:          dto.ID,
		Email:       dto.Email,
		AccessToken: token,
	}, nil
}
