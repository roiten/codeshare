package users_transport_http

import (
	app_logger "codeshare/internal/app/logger"
	"encoding/json"
	"fmt"
	"net/http"
)

type CreateUserRequest struct {
	Nickname string  `json:"nickname"`
	Email    *string `json:"email"`
}

type CreateUserResponse struct {
	ID       int     `json:"id"`
	Nickname string  `json:"nickname"`
	Email    *string `json:"email"`
}

func (h *UsersHTTPHandler) CreateUser(rw http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := app_logger.FromContext(ctx)

	log.Debug("Invoke user handler")
	var request CreateUserRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		fmt.Println("ошибка при создании пользователя")
	}

	rw.WriteHeader(http.StatusOK)

}
