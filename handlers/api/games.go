package api

import (
	"net/http"

	"go.laravel.com/web"

	"app/data"
	"app/services"
)

// Index returns JSON summaries for all tracked games.
func Index(r *web.Request) *web.Response {
	summaries, _, _ := services.From(r).Steam.EnrichSummaries(r, data.AllSummaries())

	return web.JSON(summaries)
}

// Show returns the full JSON payload for a single game slug, or 404 when unknown.
func Show(r *web.Request) *web.Response {
	game, ok := data.FindBySlug(r.PathValue("slug"))
	if !ok {
		return web.Abort(http.StatusNotFound)
	}

	game = services.From(r).Steam.EnrichGameDetail(r, game)

	return web.JSON(game)
}
