# [ARCHIVED] Blueprint Implementasi: Laravel Rust (`0.x` / `v0.1.5`)

> [!WARNING]
> **ARCHIVED — Tidak Dipilih (ADR-001 Accepted: Laravel Go):**
> Owner telah memilih **Laravel Go (`0.x` / `v0.1.1`)** sebagai backend resmi proyek ini. Dokumen ini disimpan hanya sebagai arsip referensi. Untuk implementasi aktif, gunakan [03-laravel-go-blueprint.md](03-laravel-go-blueprint.md).

Dokumen ini adalah panduan teknis implementasi backend menggunakan **Laravel for Rust (`0.x` / `v0.1.5`)**, mengacu pada dokumentasi resmi di `d:\MyProject\Dokumentasi Laravel\RUST-0.x\`.

---

## 1. Prasyarat & Inisialisasi Proyek

Pastikan perangkat sudah terpasang:
- **Rust `1.99+`** (via `rustup`)
- **Node.js LTS** & npm
- **Git**
- **Laravel CLI** (`powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"`)

Buat proyek baru:
```shell
laravel new gamer-progress --rust
cd gamer-progress
```

---

## 2. Penyesuaian `Cargo.toml` & `.env` (Zero-DB)

1. Pada `Cargo.toml`, biarkan `[lib]` bernama `app` dan pastikan fitur `inertia` aktif (sudah default). Karena tidak memakai database, kita dapat menghindari ketergantungan migrasi/query runtime di kode aplikasi.
2. Sesuaikan `.env`:
   ```ini
   APP_NAME="Gamer Progress"
   APP_ENV=local
   APP_DEBUG=true
   APP_URL=http://127.0.0.1:8000

   SESSION_DRIVER=cookie
   CACHE_STORE=memory
   QUEUE_CONNECTION=sync
   ```
   *(Jangan isi `DATABASE_URL`.)*

---

## 3. Struktur Direktori Target (`src/` & `tests/`)

```text
gamer-progress/
├── public/
│   └── assets/games/                  # Junction atau copy aset 4 game
├── resources/
│   ├── views/app.html                 # Root view Inertia ({{ vite(...) }})
│   └── js/                            # Kode React + TypeScript Frontend
├── src/
│   ├── app.rs                         # Konfigurasi routing, middleware, & /up health
│   ├── lib.rs                         # Deklarasi pub mod (data, http, routes, testing)
│   ├── main.rs                        # app::configure().run()
│   ├── testing.rs                     # Setup test tanpa .refresh_database()
│   ├── data/
│   │   ├── mod.rs                     # Aggregator: all_games(), find_by_slug(), dashboard_overview()
│   │   ├── types.rs                   # Structs Serialize dengan #[serde(rename_all = "camelCase")]
│   │   ├── starsavior.rs              # Hardcoded data & asset paths StarSavior
│   │   ├── gf2.rs                     # Hardcoded data & asset paths GF2: Exilium
│   │   ├── endfield.rs                # Hardcoded data & asset paths Arknights: Endfield
│   │   └── warthunder.rs              # Hardcoded data & asset paths War Thunder
│   ├── http/
│   │   ├── handlers/
│   │   │   ├── mod.rs
│   │   │   ├── dashboard.rs           # Handler "/" -> inertia::render("Dashboard", ...)
│   │   │   ├── games.rs               # Handler "/games/{slug}" -> inertia::render("Games/Show", ...)
│   │   │   └── api.rs                 # Opsional: GET /api/games & /api/games/{slug}
│   │   └── middleware/
│   │       ├── mod.rs
│   │       └── handle_inertia_requests.rs
│   └── routes/
│       ├── mod.rs
│       ├── web.rs                     # Route web (Dashboard & Games)
│       └── api.rs                     # Route stateless JSON (/api/games)
└── tests/
    └── games.rs                       # Feature tests #[laravel::test]
```

---

## 4. Contoh Implementasi Kode Idiomatik Laravel Rust

### 4.1 `src/app.rs` (Zero-DB Configuration)
```rust
use laravel::inertia;
use laravel::prelude::*;

use crate::http::middleware::HandleInertiaRequests;
use crate::routes;

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests));
            });
        })
}
```

### 4.2 `src/data/types.rs` (Kontrak JSON `camelCase`)
```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum GameSlug {
    Starsavior,
    Gf2,
    Endfield,
    Warthunder,
}

impl GameSlug {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Starsavior => "starsavior",
            Self::Gf2 => "gf2",
            Self::Endfield => "endfield",
            Self::Warthunder => "warthunder",
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NavGameItem {
    pub slug: GameSlug,
    pub name: &'static str,
    pub short_name: &'static str,
    pub icon_url: &'static str,
    pub accent_color: &'static str,
    pub completion_percent: u8,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GameTheme {
    pub primary_hex: &'static str,
    pub secondary_hex: &'static str,
    pub badge_bg_class: &'static str,
    pub hero_overlay_class: &'static str,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HighlightStat {
    pub label: &'static str,
    pub value: &'static str,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GameSummary {
    pub slug: GameSlug,
    pub name: &'static str,
    pub short_name: &'static str,
    pub genre: &'static str,
    pub platform: &'static str,
    pub status: &'static str,
    pub account_rank_label: &'static str,
    pub completion_percent: u8,
    pub current_objective: &'static str,
    pub last_played: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub hours_played: Option<u32>,
    pub hero_image_url: &'static str,
    pub logo_url: &'static str,
    pub icon_url: &'static str,
    pub theme: GameTheme,
    pub highlight_stats: Vec<HighlightStat>,
}

// Lanjutkan struct Milestone, MediaAsset, ActivityLog, dan enum ber-tag:
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "kind", rename_all = "lowercase")]
pub enum GameSpecificData {
    #[serde(rename_all = "camelCase")]
    Starsavior {
        journey_chapter: &'static str,
        arcana_progress: &'static str,
        active_event_name: &'static str,
        active_event_banner_url: &'static str,
        saviors: Vec<StarSaviorUnit>,
    },
    #[serde(rename_all = "camelCase")]
    Gf2 {
        commander_level: u16,
        campaign_chapter: &'static str,
        weekly_boss_tier: &'static str,
        platoon_name: &'static str,
        dolls: Vec<Gf2Doll>,
    },
    // Endfield & Warthunder mengikuti struktur di pm/04-data-contract.md
}
```

### 4.3 `src/http/middleware/handle_inertia_requests.rs`
```rust
use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::data;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, _request: &Request) -> laravel::Result<Props> {
        let nav_games = data::nav_games();

        Ok(props! {
            appName => laravel::config().app.name.clone(),
            lastUpdated => data::LAST_UPDATED,
            navGames => nav_games,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
```

### 4.4 `src/http/handlers/dashboard.rs` & `games.rs`
```rust
// src/http/handlers/dashboard.rs
use laravel::inertia::{self, Page, props};

use crate::data;

pub async fn index() -> Page {
    let payload = data::dashboard_props();

    inertia::render("Dashboard", payload)
}
```

```rust
// src/http/handlers/games.rs
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::data::{self, types::GameSlug};

// Karena GameSlug mengimplementasikan Deserialize lowercase,
// slug selain starsavior/gf2/endfield/warthunder otomatis mengembalikan 404.
pub async fn show(Params(slug): Params<GameSlug>) -> laravel::Result<Page> {
    let game = data::find_by_slug(slug).or_abort(404)?;

    Ok(inertia::render("Games/Show", props! { game }))
}
```

### 4.5 `src/routes/web.rs` & `src/routes/api.rs`
```rust
// src/routes/web.rs
use laravel::prelude::*;

use crate::http::handlers::{dashboard, games};

pub fn routes(route: &mut Router) {
    route.get("/", dashboard::index);
    route.get("/games/{slug}", games::show);
}
```

```rust
// src/routes/api.rs
use laravel::prelude::*;

use crate::http::handlers::api;

pub fn routes(route: &mut Router) {
    route.get("/games", api::index);
    route.get("/games/{slug}", api::show);
}
```

### 4.6 `src/testing.rs` & `tests/games.rs` (Zero-DB Testing)
Pada `src/testing.rs`, **jangan** panggil `.refresh_database()`:
```rust
use laravel::Application;
use laravel::foundation::ApplicationBuilder;

pub fn create() -> Application {
    configure().create()
}

pub fn configure() -> ApplicationBuilder {
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("APP_ENV", "testing"),
            ("APP_DEBUG", "true"),
            ("CACHE_STORE", "memory"),
            ("INERTIA_SSR", "false"),
            ("QUEUE_CONNECTION", "sync"),
            ("SESSION_DRIVER", "memory"),
        ])
}
```

Contoh feature test di `tests/games.rs`:
```rust
use laravel::testing::prelude::*;

#[laravel::test]
async fn dashboard_and_valid_games_render_ok(app: Application) {
    app.get("/").await.assert_ok();

    for slug in ["starsavior", "gf2", "endfield", "warthunder"] {
        app.get(&format!("/games/{slug}")).await.assert_ok();
    }
}

#[laravel::test]
async fn unknown_game_slug_returns_404(app: Application) {
    app.get("/games/non-existent").await.assert_not_found();
}
```

---

## 5. Perintah Operasional Harian (Rust)

| Keperluan | Perintah |
| :--- | :--- |
| Jalankan dev server + Vite HMR | `laravel dev` |
| Cek seluruh daftar route | `laravel route:list` |
| Jalankan unit & feature tests | `cargo test` |
| Cek lint/typecheck frontend | `npm run check` |
| Build produksi | `npm run build` lalu `cargo run --release` |
