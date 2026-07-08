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
	CreateUser(ctx context.Context, user domain.User) (domain.User, error)
	GetUserByID(ctx context.Context, userId int) (domain.User, error)
	GetUserByEmail(ctx context.Context, email string) (domain.User, error)
	UpdateUser(ctx context.Context, user domain.User) (domain.User, error)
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
			Method:  http.MethodPost,
			Path:    "/user/update",
			Handler: h.UpdateUser,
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
