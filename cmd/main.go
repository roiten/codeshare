package main

import (
	"context"
	"fmt"
	"os"
	"os/signal"
	"syscall"

	"github.com/joho/godotenv"

	"codeshare/internal/app/auth"
	app_logger "codeshare/internal/app/logger"
	"codeshare/internal/app/storage/postgres"
	app_http_middleware "codeshare/internal/app/transport/http/middleware"
	app_http_server "codeshare/internal/app/transport/http/server"

	repositories_infra_pijul "codeshare/internal/features/repos/infrastructure/pijul"
	repositories_service "codeshare/internal/features/repos/service"
	repositories_transport "codeshare/internal/features/repos/transport"

	users_repository_postgres "codeshare/internal/features/users/repository/postgres"
	users_service "codeshare/internal/features/users/service"
	users_transport_http "codeshare/internal/features/users/transport/http"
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

	usersRepo := users_repository_postgres.NewUsersRepository(db)

	usersService := users_service.NewUsersService(usersRepo)

	tokenManager := auth.NewTokenManager(auth.NewConfigMust())

	usersHandler := users_transport_http.NewUsersHTTPHandler(
		usersService,
		tokenManager,
	)

	repositoriesCloner := repositories_infra_pijul.NewCloner("./repositories")

	repositoriesService := repositories_service.NewService(
		repositoriesCloner,
	)

	repositoriesHandler := repositories_transport.NewRepositoriesHTTPHandler(
		logger,
		repositoriesService,
	)

	apiVersionRouter := app_http_server.NewAPIVersionRouter(
		app_http_server.ApiVersion1,
	)

	apiVersionRouter.RegisterRouter(usersHandler.Routes()...)
	apiVersionRouter.RegisterRouter(repositoriesHandler.Routes()...)

	httpServer := app_http_server.NewHTTPServer(
		app_http_server.NewConfigMust(),
		logger,
		app_http_middleware.RequestID(),
		app_http_middleware.Logger(logger),
		app_http_middleware.Panic(),
		app_http_middleware.Trace(),
	)

	httpServer.RegisterAPIRouter(apiVersionRouter)

	if err := httpServer.Run(ctx); err != nil {
		logger.WithError(err).Error("Http server run error")
	}
}