package routes

import (
	"go.laravel.com/config"
	"go.laravel.com/routing"

	"app/handlers/api"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/games", api.Index).Name("api.games.index")
	route.Get("/games/{slug}", api.Show).Name("api.games.show")
}
