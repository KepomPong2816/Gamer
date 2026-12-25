package dashboard

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/data"
	"app/services"
)

// Index renders the main gamer progress overview page.
func Index(r *web.Request) *web.Response {
	summaries, profile, syncMeta := services.From(r).Steam.EnrichSummaries(r, data.AllSummaries())

	return inertia.Render("Dashboard", data.DashboardPropsWithSteam(summaries, profile, &syncMeta))
}
