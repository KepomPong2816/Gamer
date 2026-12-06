# Blueprint Implementasi: Laravel Go (`0.x` / `v0.1.1`)

Dokumen ini adalah panduan teknis implementasi backend menggunakan **Laravel for Go (`0.x` / `v0.1.1`)**, mengacu pada dokumentasi resmi di `d:\MyProject\Dokumentasi Laravel\GO-0.x\`.

---

## 1. Prasyarat & Inisialisasi Proyek

Pastikan perangkat sudah terpasang:
- **Go `1.27+`**
- **Node.js LTS** & npm
- **Git**
- **Laravel CLI** (`powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"`)

Buat proyek baru, lalu bersihkan sisa scaffold database bawaan dan rapikan `go.mod`:
```shell
laravel new gamer-progress --go
cd gamer-progress
go mod tidy
```

> [!NOTE]
> Setelah `bootstrap/app.go` dilepas dari `db/postgres`, `migrations`, dan `models.User`, hapus file bawaan yang tidak terpakai (`models/`, `database/migrations/`, `database/seeders/`, `database/factories/`, serta `tests/feature/welcome_test.go` jika masih mengacu ke DB/User) lalu jalankan `go mod tidy`.

---

## 2. Konfigurasi `.env` (Zero-DB)

Sesuaikan `.env` dan `.env.example` agar tidak memakai database sama sekali:
```ini
APP_NAME="Gamer Progress"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

SESSION_DRIVER=cookie
CACHE_STORE=memory
QUEUE_CONNECTION=sync
```
*(Jangan definisikan `DATABASE_URL`.)*

---

## 3. Struktur Package Target

Di Laravel Go, modul Go selalu bernama `app` (`import "app/..."`):

```text
gamer-progress/
├── main.go                            # laravel.Run(bootstrap.Options())
├── bootstrap/
│   └── app.go                         # Konfigurasi Options() tanpa DB Drivers/Auth/Migrations
├── data/                              # Package data hardcoded in-memory
│   ├── types.go                       # Struct Go dengan json:"camelCase" tags
│   ├── catalog.go                     # AllGames(), FindBySlug(), DashboardProps(), NavGames()
│   ├── starsavior.go                  # Data & path aset StarSavior
│   ├── gf2.go                         # Data & path aset GF2: Exilium
│   ├── endfield.go                    # Data & path aset Arknights: Endfield
│   └── warthunder.go                  # Data & path aset War Thunder
├── handlers/
│   ├── dashboard/
│   │   └── dashboard.go               # Index -> inertia.Render("Dashboard", ...)
│   ├── games/
│   │   └── games.go                   # Show -> inertia.Render("Games/Show", ...)
│   └── api/
│       └── games.go                   # Opsional: Index & Show JSON via web.JSON(...)
├── routes/
│   ├── web.go                         # Web routes
│   └── api.go                         # API routes (/api/games)
├── resources/
│   ├── resources.go                   # //go:embed views
│   ├── views/app.html                 # Root view Inertia ({{vite ...}})
│   └── js/                            # Kode React + TypeScript Frontend
├── public/
│   └── assets/games/                  # Junction atau copy aset 4 game
└── tests/
    ├── tests.go                       # Setup test tanpa laraveltest.RefreshDatabase
    └── feature/
        └── games_test.go              # Feature test dashboard, 4 game, & 404
```

---

## 4. Contoh Implementasi Kode Idiomatik Laravel Go

### 4.1 `bootstrap/app.go` (Zero-DB Configuration)
Hapus `Drivers`, `Migrations`, dan `auth.Session[models.User]{}` dari konfigurasi default:

```go
package bootstrap

import (
	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/data"
	"app/resources"
	"app/routes"
)

func Options() laravel.Options {
	return laravel.Options{
		Views: resources.Views,
		Routes: laravel.Routes{
			Web:    routes.Web,
			API:    routes.API,
			Health: "/up",
		},
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Web.Append(inertia.Middleware{
				Share:     share,
				ErrorPage: "Error",
			})
		},
	}
}

func share(r *web.Request) (inertia.Props, error) {
	return inertia.Props{
		"appName":     config.From(r).App.Name,
		"lastUpdated": data.LastUpdated,
		"navGames":    data.NavGames(),
	}, nil
}
```

### 4.2 `data/types.go` (Kontrak JSON `camelCase`)
```go
package data

type NavGameItem struct {
	Slug              string `json:"slug"`
	Name              string `json:"name"`
	ShortName         string `json:"shortName"`
	IconURL           string `json:"iconUrl"`
	AccentColor       string `json:"accentColor"`
	CompletionPercent int    `json:"completionPercent"`
}

type GameTheme struct {
	PrimaryHex       string `json:"primaryHex"`
	SecondaryHex     string `json:"secondaryHex"`
	BadgeBgClass     string `json:"badgeBgClass"`
	HeroOverlayClass string `json:"heroOverlayClass"`
}

type HighlightStat struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

type GameSummary struct {
	Slug              string          `json:"slug"`
	Name              string          `json:"name"`
	ShortName         string          `json:"shortName"`
	Genre             string          `json:"genre"`
	Platform          string          `json:"platform"`
	Status            string          `json:"status"`
	AccountRankLabel  string          `json:"accountRankLabel"`
	CompletionPercent int             `json:"completionPercent"`
	CurrentObjective  string          `json:"currentObjective"`
	LastPlayed        string          `json:"lastPlayed"`
	HoursPlayed       *int            `json:"hoursPlayed,omitempty"`
	HeroImageURL      string          `json:"heroImageUrl"`
	LogoURL           string          `json:"logoUrl"`
	IconURL           string          `json:"iconUrl"`
	Theme             GameTheme       `json:"theme"`
	HighlightStats    []HighlightStat `json:"highlightStats"`
}

type GameDetail struct {
	Summary       GameSummary  `json:"summary"`
	Description   string       `json:"description"`
	HeroVideoURL  *string      `json:"heroVideoUrl,omitempty"`
	HeroPosterURL string       `json:"heroPosterUrl"`
	Milestones    []Milestone  `json:"milestones"`
	Gallery       []MediaAsset `json:"gallery"`
	Details       any          `json:"details"` // Struct spesifik dengan field Kind: "starsavior" | "gf2" | "endfield" | "warthunder"
}
```

### 4.3 `handlers/dashboard/dashboard.go`, `handlers/games/games.go`, & `handlers/api/games.go`

> [!IMPORTANT]
> Pastikan `data.DashboardProps()` mengembalikan **`inertia.Props`** (`map[string]any`) karena `inertia.Render("Dashboard", props)` menerima `inertia.Props`. Jika Anda lebih suka memakai struct Go bertipe kuat untuk Dashboard, implementasikan method `Component() string { return "Dashboard" }` pada struct tersebut lalu panggil `inertia.RenderPage(...)`.

```go
// handlers/dashboard/dashboard.go
package dashboard

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/data"
)

func Index(r *web.Request) *web.Response {
	return inertia.Render("Dashboard", data.DashboardProps())
}
```

```go
// handlers/games/games.go
package games

import (
	"net/http"

	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/data"
)

func Show(r *web.Request) *web.Response {
	slug := r.PathValue("slug")

	game, ok := data.FindBySlug(slug)
	if !ok {
		return web.Abort(http.StatusNotFound)
	}

	return inertia.Render("Games/Show", inertia.Props{
		"game": game,
	})
}
```

```go
// handlers/api/games.go
package api

import (
	"net/http"

	"go.laravel.com/web"

	"app/data"
)

func Index(r *web.Request) *web.Response {
	return web.JSON(data.AllSummaries())
}

func Show(r *web.Request) *web.Response {
	game, ok := data.FindBySlug(r.PathValue("slug"))
	if !ok {
		return web.Abort(http.StatusNotFound)
	}

	return web.JSON(game)
}
```

### 4.4 `routes/web.go` & `routes/api.go`
Tambahkan `route.Fallback` di akhir `routes/web.go` agar URL yang tidak cocok rute apa pun tetap melewati `inertia.Middleware` dan merender komponen React `"Error"` (status `404`):

```go
// routes/web.go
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
	route.Get("/", dashboard.Index)
	route.Get("/games/{slug}", games.Show)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
```

```go
// routes/api.go
package routes

import (
	"go.laravel.com/config"
	"go.laravel.com/routing"

	"app/handlers/api"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/games", api.Index)
	route.Get("/games/{slug}", api.Show)
}
```

### 4.5 `tests/tests.go` & `tests/feature/games_test.go` (Zero-DB Testing)
Pada `tests/tests.go`, **hapus** `laraveltest.RefreshDatabase`:

```go
package tests

import (
	"testing"

	"go.laravel.com/laraveltest"

	"app/bootstrap"
)

func New(t testing.TB, with ...laraveltest.Option) *laraveltest.Client {
	with = append([]laraveltest.Option{
		laraveltest.Env(map[string]string{
			"APP_ENV":          "testing",
			"APP_DEBUG":        "true",
			"CACHE_STORE":      "memory",
			"INERTIA_SSR":      "false",
			"QUEUE_CONNECTION": "sync",
			"SESSION_DRIVER":   "memory",
		}),
	}, with...)

	return laraveltest.New(t, bootstrap.Options(), with...)
}
```

Contoh feature test di `tests/feature/games_test.go`:
```go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestDashboardAndGamePagesRenderOK(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertOK()

	for _, slug := range []string{"starsavior", "gf2", "endfield", "warthunder"} {
		client.Get("/games/" + slug).AssertOK()
	}
}

func TestUnknownGameSlugReturnsNotFound(t *testing.T) {
	client := tests.New(t)

	client.Get("/games/non-existent").AssertNotFound()
}
```

---

## 5. Perintah Operasional Harian (Go)

| Keperluan | Perintah |
| :--- | :--- |
| Jalankan dev server + Vite HMR | `laravel dev` |
| Cek seluruh daftar route | `laravel route:list` |
| Jalankan unit & feature tests | `go test ./...` |
| Cek race condition saat test | `go test -race ./...` |
| Cek lint/typecheck frontend | `npm run check` |
| Build single binary produksi | `npm run build` lalu `go build -o app .` |
