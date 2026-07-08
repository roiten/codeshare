package users_transport_http

import (
	"codeshare/internal/app/domain"
	app_http_server "codeshare/internal/app/transport/http/server"
	"context"
	"net/http"
)

type UsersHTTPHandler struct {
	usersService UsersService
}

type UsersService interface {
	CreateUser(ctx context.Context, user domain.CreateUser) (domain.User, error)

	GetUserByID(ctx context.Context, userId int) (domain.User, error)
	GetUserByEmail(ctx context.Context, email string) (domain.User, error)

	UpdateEmail(ctx context.Context, req domain.UpdateEmail) (domain.User, error)
	ChangePassword(ctx context.Context, req domain.ChangePassword) error

	DeleteUser(ctx context.Context, userId int) error
}

func NewUsersHTTPHandler(usersService UsersService) *UsersHTTPHandler {
	return &UsersHTTPHandler{
		usersService: usersService,
	}
}

func (h *UsersHTTPHandler) Routes() []app_http_server.Route {
	return []app_http_server.Route{
		{
			Method:  http.MethodPost,
			Path:    "/user/create",
			Handler: h.CreateUser,
		},
		{
			Method:  http.MethodPatch,
			Path:    "/user/email",
			Handler: h.UpdateEmail,
		},
		{
			Method:  http.MethodPatch,
			Path:    "/user/password",
			Handler: h.ChangePassword,
		},
		{
			Method:  http.MethodGet,
			Path:    "/user/id/{id}",
			Handler: h.GetUserByID,
		},
		{
			Method:  http.MethodGet,
			Path:    "/user/email/{email}",
			Handler: h.GetUserByEmail,
		},
		{
			Method:  http.MethodDelete,
			Path:    "/user/{id}",
			Handler: h.DeleteUser,
		},
	}
}
