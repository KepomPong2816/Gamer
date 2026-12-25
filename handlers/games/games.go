package games

import (
	"net/http"

	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/data"
	"app/services"
)

// Show renders the detail page for a specific game slug, or 404 when unknown.
func Show(r *web.Request) *web.Response {
	slug := r.PathValue("slug")

	game, ok := data.FindBySlug(slug)
	if !ok {
		return web.Abort(http.StatusNotFound)
	}

	game = services.From(r).Steam.EnrichGameDetail(r, game)

	return inertia.Render("Games/Show", inertia.Props{
		"game": game,
	})
}
