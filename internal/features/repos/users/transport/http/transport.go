package repos_transport_http

import (
	"codeshare/internal/app/auth"
	"codeshare/internal/app/domain"
	app_http_middleware "codeshare/internal/app/transport/http/middleware"
	app_http_server "codeshare/internal/app/transport/http/server"
	"context"
	"net/http"
)

type UsersHTTPHandler struct {
	reposService   ReposService
	tokenManager   *auth.TokenManager
	authMiddleware app_http_middleware.Middleware
}

type ReposService interface {
	UpdateRepository(ctx context.Context, user domain.CreateUser) (domain.User, error)
	Login(ctx context.Context, email, password string) (domain.User, error)

	GetUserByID(ctx context.Context, userId int) (domain.User, error)
	GetUserByEmail(ctx context.Context, email string) (domain.User, error)

	UpdateEmail(ctx context.Context, req domain.UpdateEmail) (domain.User, error)
	ChangePassword(ctx context.Context, req domain.ChangePassword) error

	DeleteUser(ctx context.Context, userId int) error
}

func NewUsersHTTPHandler(usersService UsersService, tokenManager *auth.TokenManager) *UsersHTTPHandler {
	return &UsersHTTPHandler{
		usersService:   usersService,
		tokenManager:   tokenManager,
		authMiddleware: app_http_middleware.Auth(tokenManager),
	}
}

func (h *UsersHTTPHandler) Routes() []app_http_server.Route {
	return []app_http_server.Route{
		{
			Method:  http.MethodPost,
			Path:    "/auth/register",
			Handler: h.Register,
		},
		{
			Method:  http.MethodPost,
			Path:    "/auth/login",
			Handler: h.Login,
		},
		{
			Method:  http.MethodPatch,
			Path:    "/user/email",
			Handler: h.withAuth(h.UpdateEmail),
		},
		{
			Method:  http.MethodPatch,
			Path:    "/user/password",
			Handler: h.withAuth(h.ChangePassword),
		},
		{
			Method:  http.MethodGet,
			Path:    "/user/me",
			Handler: h.withAuth(h.GetCurrentUser),
		},
		{
			Method:  http.MethodGet,
			Path:    "/user/email/{email}",
			Handler: h.GetUserByEmail,
		},
		{
			Method:  http.MethodDelete,
			Path:    "/user",
			Handler: h.withAuth(h.DeleteUser),
		},
	}
}

func (h *UsersHTTPHandler) withAuth(handler http.HandlerFunc) http.HandlerFunc {
	return func(rw http.ResponseWriter, r *http.Request) {
		h.authMiddleware(handler).ServeHTTP(rw, r)
	}
}
