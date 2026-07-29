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

	comments_repository "codeshare/internal/features/comments/repository"
	comments_service "codeshare/internal/features/comments/service"
	comments_transport "codeshare/internal/features/comments/transport"
	patches_infra_pijul "codeshare/internal/features/patches/infrastructure"
	patches_repository "codeshare/internal/features/patches/repository"
	patches_service "codeshare/internal/features/patches/service"
	patches_transport "codeshare/internal/features/patches/transport"

	projects_infra_pijul "codeshare/internal/features/projects/infrastructure/pijul"
	projects_repository "codeshare/internal/features/projects/repository"
	projects_service "codeshare/internal/features/projects/service"
	projects_transport "codeshare/internal/features/projects/transport"

	files_infrastructure "codeshare/internal/features/files/infrastructure"
	files_repository "codeshare/internal/features/files/repository"
	files_service "codeshare/internal/features/files/service"
	files_transport "codeshare/internal/features/files/transport"

	review_repository "codeshare/internal/features/review/repository"
	review_service "codeshare/internal/features/review/service"
	review_transport "codeshare/internal/features/review/transport/http"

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

	projectsCloner := projects_infra_pijul.NewCloner("./repositories")
	projectsRepo := projects_repository.NewProjectsRepository(db)

	projectsService := projects_service.NewService(
		projectsRepo,
		projectsCloner,
	)

	projectsHandler := projects_transport.NewRepositoriesHTTPHandler(
		logger,
		projectsService,
	)

	filesCommander := files_infrastructure.NewCommander("./repositories")
	filesRepo := files_repository.NewProjectsRepository(db)

	filesService := files_service.NewService(
		filesRepo,
		filesCommander,
	)

	filesHandler := files_transport.NewFilesHTTPHandler(
		logger,
		filesService,
	)

	patchesRepo := patches_repository.NewProjectsRepository(db)
	patchesPijul := patches_infra_pijul.NewPijul("./repositories")
	patchesService := patches_service.NewService(
		patchesRepo,
		patchesPijul,
	)
	patchesHandler := patches_transport.NewPatchesHTTPHandler(
		logger,
		patchesService,
	)

	reviewsRepo := review_repository.NewReviewsRepository(db)
	reviewsService := review_service.NewReviewStorage(
		reviewsRepo,
	)
	reviewsHandler := review_transport.NewReviesHTTPHandler(
		reviewsService,
	)

	commentsRepo := comments_repository.NewCommentsRepository(db)
	commentsService := comments_service.NewCommentsService(commentsRepo, usersRepo)
	commentsHandler := comments_transport.NewCommentsHTTPHandler(commentsService)

	apiVersionRouter := app_http_server.NewAPIVersionRouter(
		app_http_server.ApiVersion1,
	)

	apiVersionRouter.RegisterRouter(usersHandler.Routes()...)
	apiVersionRouter.RegisterRouter(projectsHandler.Routes()...)
	apiVersionRouter.RegisterRouter(filesHandler.Routes()...)
	apiVersionRouter.RegisterRouter(patchesHandler.Routes()...)
	apiVersionRouter.RegisterRouter(reviewsHandler.Routes()...)
	apiVersionRouter.RegisterRouter(commentsHandler.Routes()...)

	httpServer := app_http_server.NewHTTPServer(
		app_http_server.NewConfigMust(),
		logger,
		app_http_middleware.RequestID(),
		app_http_middleware.Logger(logger),
		app_http_middleware.Panic(),
		app_http_middleware.Trace(),
		app_http_middleware.Auth(tokenManager),
	)

	httpServer.RegisterAPIRouter(apiVersionRouter)

	if err := httpServer.Run(ctx); err != nil {
		logger.WithError(err).Error("http server run error")
	}
}
