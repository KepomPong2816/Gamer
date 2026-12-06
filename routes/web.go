package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/dashboard"
	"app/handlers/games"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", dashboard.Index).Name("dashboard")
	route.Get("/games/{slug}", games.Show).Name("games.show")

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
