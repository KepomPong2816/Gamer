package api

import (
	"net/http"

	"go.laravel.com/web"

	"app/data"
)

// Index returns JSON summaries for all tracked games.
func Index(r *web.Request) *web.Response {
	return web.JSON(data.AllSummaries())
}

// Show returns the full JSON payload for a single game slug, or 404 when unknown.
func Show(r *web.Request) *web.Response {
	game, ok := data.FindBySlug(r.PathValue("slug"))
	if !ok {
		return web.Abort(http.StatusNotFound)
	}

	return web.JSON(game)
}
