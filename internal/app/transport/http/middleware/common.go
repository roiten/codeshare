package app_http_middleware

import (
	app_logger "codeshare/internal/app/logger"
	app_http_response "codeshare/internal/app/transport/http/response"
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/google/uuid"
)

func RequestID() Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			requestId := r.Header.Get("X-Request-ID")
			if requestId == "" {
				requestId = uuid.NewString()
			}
			r.Header.Set("X-Request-ID", requestId)
			w.Header().Set("X-Request-ID", requestId)

			next.ServeHTTP(w, r)
		})
	}
}

func Logger(log *app_logger.Logger) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			requestID := r.Header.Get("X-Request-ID")
			l := log.With(fmt.Sprintf("request_id %v url %v", requestID, r.URL.String()))

			ctx := context.WithValue(r.Context(), "log", l)
			next.ServeHTTP(w, r.WithContext(ctx))
		})

	}
}

func Panic() Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := r.Context()
			log := app_logger.FromContext(ctx)
			responseHandler := app_http_response.NewHTTPResponseHandler(log, w)

			defer func() {
				if p := recover(); p != nil {
					responseHandler.PanicResponse(p, "during handle http request got unexpected panic")
					// log.Error(string(debug.Stack()))
				}
			}()

			next.ServeHTTP(w, r)
		})
	}
}

func Trace() Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := r.Context()

			log := app_logger.FromContext(ctx)

			rw := app_http_response.NewResponseWriter(w)

			before := time.Now()

			log.With(
				"time", before.UTC().Format(time.RFC3339),
				"method", r.Method,
				"path", r.URL.Path,
				"remote_addr", r.RemoteAddr,
			).Debug(">>> incoming HTTP request")

			next.ServeHTTP(rw, r)

			latency := time.Since(before)

			log.With(
				"status_code", rw.GetStatusCodeOrPanic(),
				"latency", latency.String(),
				"method", r.Method,
				"path", r.URL.Path,
			).Debug("<<< done HTTP request")
		})
	}
}
