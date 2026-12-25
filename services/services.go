package services

import (
	"context"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/config"

	"app/steam"
)

type Services struct {
	Steam *steam.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		Steam: steam.NewClient(
			env.String("STEAM_API_KEY", ""),
			env.String("STEAM_ID", ""),
			time.Duration(env.Int("STEAM_CACHE_TTL_MINUTES", 15))*time.Minute,
			time.Duration(env.Int("STEAM_HTTP_TIMEOUT_SECONDS", 5))*time.Second,
		),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
