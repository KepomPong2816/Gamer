package dashboard

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/data"
)

// Index renders the main gamer progress overview page.
func Index(r *web.Request) *web.Response {
	return inertia.Render("Dashboard", data.DashboardProps())
}
