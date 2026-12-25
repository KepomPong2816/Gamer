package bootstrap

import (
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/commands"
	"app/data"
	"app/jobs"
	"app/listeners"
	"app/resources"
	"app/routes"
	"app/services"
)

func Options() laravel.Options {
	var trustedProxies []string

	return laravel.Options{
		Configure: func(_ *config.Config, env *config.Env) {
			trustedProxies = parseTrustedProxies(env.String("TRUSTED_PROXIES", "127.0.0.1,::1"))
		},
		Routes: laravel.Routes{
			Web:    routes.Web,
			API:    routes.API,
			Health: "/up",
		},
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			if len(trustedProxies) > 0 {
				m.Proxies = trustedProxies
			}

			m.Web.Append(inertia.Middleware{
				Share:     share,
				ErrorPage: "Error",
			})
		},
		Views: resources.Views,

		Commands:  commands.All,
		Schedule:  commands.Schedule,
		Listeners: listeners.All,
		Jobs:      jobs.All,

		Services: laravel.BuildServices(services.New),
	}
}

func share(r *web.Request) (inertia.Props, error) {
	return inertia.Props{
		"appName":     config.From(r).App.Name,
		"lastUpdated": data.LastUpdated,
		"navGames":    data.NavGames(),
	}, nil
}

func parseTrustedProxies(raw string) []string {
	if strings.EqualFold(strings.TrimSpace(raw), "none") {
		return nil
	}

	parts := strings.Split(raw, ",")
	proxies := make([]string, 0, len(parts))
	for _, part := range parts {
		if trimmed := strings.TrimSpace(part); trimmed != "" {
			proxies = append(proxies, trimmed)
		}
	}

	return proxies
}
