package app_http_server

import (
	"fmt"
	"net/http"
)

type ApiVersion string

var ApiVersion1 = ApiVersion("v1")

type APIVersionRouter struct {
	*http.ServeMux //роутер встраивает servermux а servermux инплементиует интерфейс http handler. а что httpl handler делает?
	apiVersion     ApiVersion
}

func NewAPIVersionRouter(apiVersion ApiVersion) *APIVersionRouter {
	return &APIVersionRouter{
		ServeMux:   http.NewServeMux(),
		apiVersion: apiVersion,
	}
}

func (r *APIVersionRouter) RegisterRouter(routes ...Route) {
	for _, route := range routes {
		pattern := fmt.Sprintf("%s %s", route.Method, route.Path)
		r.Handle(pattern, route.Handler)
	}
}
