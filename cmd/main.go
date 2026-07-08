package main

import (
	"codeshare/internal/app/auth"
	app_logger "codeshare/internal/app/logger"
	"codeshare/internal/app/storage/postgres"
	app_http_middleware "codeshare/internal/app/transport/http/middleware"
	app_http_server "codeshare/internal/app/transport/http/server"
	users_repository_postgres "codeshare/internal/features/users/repository/postgres"
	users_service "codeshare/internal/features/users/service"
	users_transport_http "codeshare/internal/features/users/transport/http"
	"context"
	"fmt"
	"os"
	"os/signal"
	"syscall"

	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil {
		panic(err)
	}

	ctx, cancel := signal.NotifyContext(
		context.Background(),
		syscall.SIGINT,
		syscall.SIGTERM,
	)
	defer cancel()

	fmt.Println("Hello Review app!")

	logger, err := app_logger.NewLogger(app_logger.NewConfigMust())
	if err != nil {
		fmt.Println("failed to init application logger:", err)
		os.Exit(1)
	}
	defer logger.Close()

	logger.Debug("Starting Review App")

	db, err := postgres.New(postgres.NewConfigMust())
	if err != nil {
		logger.WithError(err).Fatal("failed to connect postgres")
	}
	defer db.Close()

	repo := users_repository_postgres.NewUsersRepository(db)
	service := users_service.NewUsersService(repo)
	tokenManager := auth.NewTokenManager(auth.NewConfigMust())
	handler := users_transport_http.NewUsersHTTPHandler(service, tokenManager)
	usersRoutes := handler.Routes()

	apiVersionRouter := app_http_server.NewAPIVersionRouter(app_http_server.ApiVersion1)
	apiVersionRouter.RegisterRouter(usersRoutes...)

	httpServer := app_http_server.NewHTTPServer(
		app_http_server.NewConfigMust(),
		logger,
		app_http_middleware.RequestID(),
		app_http_middleware.Logger(logger),
		app_http_middleware.Panic(),
		app_http_middleware.Trace(),
	)

	httpServer.RegisterAPIRouter(apiVersionRouter)

	err = httpServer.Run(ctx)
	if err != nil {
		logger.WithError(err).Error("Http server run error")
	}
}
