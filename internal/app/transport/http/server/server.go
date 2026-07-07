package app_http_server

import (
	app_logger "codeshare/internal/app/logger"
	app_http_middleware "codeshare/internal/app/transport/http/middleware"
	"context"
	"errors"
	"fmt"
	"net/http"
)

type HTTPServer struct {
	mux        *http.ServeMux
	config     Config
	log        *app_logger.Logger
	middleware []app_http_middleware.Middleware
}

func NewHTTPServer(
	conf Config,
	log *app_logger.Logger,
	middleware ...app_http_middleware.Middleware,
) *HTTPServer {
	return &HTTPServer{
		mux:        http.NewServeMux(),
		config:     conf,
		log:        log,
		middleware: middleware,
	}
}

func (h *HTTPServer) RegisterAPIRouter(routers ...*APIVersionRouter) {
	for _, router := range routers {
		prefix := "/api/" + string(router.apiVersion)

		h.mux.Handle(
			prefix+"/",
			http.StripPrefix(prefix, router),
		)
	}
}

func (h *HTTPServer) Run(ctx context.Context) error { //что такое контекс и почему мы ждем его отмены
	mux := app_http_middleware.ChainMiddleware(h.mux, h.middleware...)

	server := &http.Server{
		Addr:    h.config.Addr,
		Handler: mux,
	}
	ch := make(chan error, 1)
	go func() {
		defer close(ch)

		h.log.Warn("Start HTTP Server ", fmt.Sprintf("addr %v", h.config.Addr))
		err := server.ListenAndServe()
		if !errors.Is(err, http.ErrServerClosed) {
			ch <- err
		}
	}()

	select {
	case err := <-ch:
		if err != nil {
			return fmt.Errorf("listen and server http: %w", err)
		}
	case <-ctx.Done():
		h.log.Warn("shutdown http server ... ")
		shutdownCtx, cancel := context.WithTimeout(
			context.Background(),
			h.config.ShutdownTimeout,
		)
		defer cancel()

		if err := server.Shutdown(shutdownCtx); err != nil {
			_ = server.Close()
			return fmt.Errorf("shutdown http server: %w", err)
		}

		h.log.Warn("HTTP server stopped ")
	}

	return nil
}
