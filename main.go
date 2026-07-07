package main

import (
	app_logger "codeshare/internal/app/logger"
	app_http_middleware "codeshare/internal/app/transport/http/middleware"
	app_http_server "codeshare/internal/app/transport/http/server"
	users_transport_http "codeshare/internal/features/users/transport/http"
	"context"
	"fmt"
	"os"
	"os/signal"
	"syscall"
)

func main() {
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

	UsersTransportHTTP := users_transport_http.NewUsersHTTPHandler(nil)
	usersRoutes := UsersTransportHTTP.Routes()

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
