# CR-001 & ADR-002: Spesifikasi Integrasi Steam Web API (Hybrid Zero-DB)

**ID Perubahan:** CR-001 / ADR-002  
**Status:** Approved — Siap Dieksekusi (Paralel Backend & Frontend)  
**Target Stack:** Laravel Go (`0.x` / `v0.1.1`) (`httpclient` + `cache` memory) + React Inertia  
**Mode Data:** Hybrid (In-Memory Hardcoded + Live Read-Only Steam Sync dengan Graceful Fallback)

---

## 1. Keputusan Arsitektur & AppID Registry

Seluruh 4 game yang dimainkan Owner menggunakan client Steam, sehingga kita menambahkan lapisan **Steam Enricher** opsional yang memperkaya data hardcoded saat request masuk (dan di-cache di RAM dengan `CACHE_STORE=memory`).

| Game Slug | Nama Game | Steam AppID | Store URL |
| :--- | :--- | :---: | :--- |
| `starsavior` | StarSavior | `3609080` | `https://store.steampowered.com/app/3609080/` |
| `gf2` | Girls' Frontline 2: Exilium *(Darkwinter)* | `3347400` | `https://store.steampowered.com/app/3347400/` |
| `endfield` | Arknights: Endfield | `4732690` | `https://store.steampowered.com/app/4732690/` |
| `warthunder` | War Thunder | `236390` | `https://store.steampowered.com/app/236390/` |

---

## 2. Konfigurasi `.env` & Keamanan

Tambahkan variabel berikut ke `.env.example` (dengan nilai kosong) dan `.env` lokal Owner:

```ini
STEAM_API_KEY=
STEAM_ID=
STEAM_CACHE_TTL_MINUTES=15
STEAM_HTTP_TIMEOUT_SECONDS=5
```

> [!CAUTION]
> **Aturan Keamanan:**
> - `STEAM_API_KEY` **tidak boleh** di-commit ke Git dan **tidak boleh** dikirim ke props Inertia atau endpoint `/api/games*`.
> - Untuk agar endpoint Steam & screenshot dapat dibaca, pastikan pada akun Steam Owner: **My Profile = Public**, **Game Details = Public** (jangan centang *Keep total playtime private*), dan **Screenshots = Public**.

---

## 3. Pemetaan Endpoint & Data Steam

### 3.1 Owned Games (Total Playtime, 2-Week Playtime, Last Played)
- **Endpoint:**  
  `GET https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key={key}&steamid={steamId}&include_appinfo=1&include_played_free_games=1&format=json`
- **Catatan Penting:** Parameter `include_played_free_games=1` **wajib** disertakan karena keempat game berstatus *free-to-play*.
- **Mapping:**
  - `playtime_forever` (menit) ➔ `round(minutes / 60)` ➔ `summary.hoursPlayed` & `steam.totalHours` (override hanya jika `> 0`)
  - `playtime_2weeks` (menit) ➔ `round(minutes / 60)` ➔ `summary.recentHoursPlayed` & `steam.recentHours`
  - `rtime_last_played` (Unix timestamp detik) ➔ `YYYY-MM-DD` ➔ `summary.lastPlayed` & `steam.lastPlayed` (override hanya jika `> 0`)

### 3.2 Player Summary (Profil Header Dashboard — Opsional)
- **Endpoint:**  
  `GET https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key={key}&steamids={steamId}&format=json`
- **Mapping:** `steamid`, `personaname`, `avatarfull`, `profileurl`, dan `gameextrainfo` (jika sedang in-game) ➔ `DashboardPageProps.steamProfile`.

### 3.3 Achievements (`GetPlayerAchievements` + `GetSchemaForGame`)
- **Endpoint 1 (Status Unlock):**  
  `GET https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/?key={key}&steamid={steamId}&appid={appId}&l=english&format=json`
- **Endpoint 2 (Metadata Nama, Deskripsi & Ikon):**  
  `GET https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key={key}&appid={appId}&l=english&format=json`
- **Merge Strategy:** Gabungkan berdasarkan `apiname` (`playerstats.achievements[].apiname` ↔ `game.availableGameStats.achievements[].name`) untuk membentuk `SteamAchievement[]` (`iconUrl`, `iconGrayUrl`, `achieved`, `unlockedAt`) serta `SteamAchievementSummary` (`unlocked`, `total`, `percent`).
- **Catatan:** Beberapa game baru/region tertentu mungkin mengembalikan schema kosong atau `success: false` (tidak punya Steam Achievements). Dalam kondisi tersebut, `achievements` cukup diisi `[]` (bukan error `500`).

### 3.4 Public Steam Screenshots (Best-Effort)
- **Endpoint Publik:**  
  `GET https://steamcommunity.com/profiles/{steamId}/screenshots/?appid={appId}&sort=newestfirst&browsefilter=myfiles&view=grid`
- **Cara Parsing & Batasan:** Karena `api.steampowered.com` tidak memiliki REST endpoint JSON resmi untuk screenshot user, backend melakukan parsing ringan (HTML/regex atau DOM scan) terhadap kartu screenshot publik pada halaman tersebut untuk mengambil hingga **12 screenshot terbaru** (`id` dari `sharedfiles/filedetails/?id=...`, `sourceUrl`, `thumbnailUrl`, `imageUrl`, dan `title` jika ada).
- **Resiliensi:** Jika halaman privat, tidak ada screenshot, atau format berubah, parser wajib mengembalikan slice kosong `[]` tanpa menggagalkan halaman.

---

## 4. Arsitektur Backend Laravel Go

```mermaid
flowchart LR
    Handler["Handler (Dashboard / Games / API)"] --> Service["services.From(r).Steam"]
    Service --> Cache{"cache.Remember (memory, 15m)"}
    Cache -- "Hit" --> Enrich["Merge ke data.GameSummary / GameDetail"]
    Cache -- "Miss" --> EnvCheck{"STEAM_API_KEY & STEAM_ID ada?"}
    EnvCheck -- "Kosong" --> Disabled["Status: disabled (pakai data hardcoded)"]
    EnvCheck -- "Ada" --> HTTP["httpclient.BaseURL(...) (timeout 5s)"]
    HTTP -- "OK" --> Enrich
    HTTP -- "Error / Private" --> Fallback["Status: fallback/partial (pakai data hardcoded)"]
```

### Aturan Implementasi Wajib di Laravel Go (`GO-0.x`):
1. **Package Terpisah (`steam/`):**
   - `steam/types.go`: struct JSON API eksternal (`ownedGamesResp`, `playerStatsResp`, `gameSchemaResp`, `playerSummariesResp`) + struct output yang cocok dengan `data.SteamGameData`, `data.SteamProfile`, `data.SteamAchievement`, `data.SteamScreenshot`.
   - `steam/client.go`: bangun client menggunakan **`httpclient.BaseURL(...)`** dari `go.laravel.com/httpclient` (JANGAN pakai `http.DefaultClient` langsung agar `httpclienttest.New` bisa melakukan fake di unit/feature test!).
   - `steam/screenshots.go`: fungsi terpisah untuk mengambil & mem-parse screenshot publik Steam Community.
2. **Service Wiring (`services/services.go` & `bootstrap/app.go`):**
   - Tambahkan field `Steam *steam.Client` di `services.Services`, inisialisasi di `services.New(env, app)` menggunakan `env.String("STEAM_API_KEY", "")`, `env.String("STEAM_ID", "")`, `env.Int("STEAM_CACHE_TTL_MINUTES", 15)`, `env.Int("STEAM_HTTP_TIMEOUT_SECONDS", 5)`.
   - Pastikan `Services: services.New` terdaftar di `bootstrap.Options()` di `bootstrap/app.go`.
3. **Caching & Concurrency:**
   - Gunakan `cache.Remember(ctx, key, ttl, ...)` dari `go.laravel.com/cache` (`CACHE_STORE=memory`).
   - Untuk Dashboard (`4` game), ambil `GetOwnedGames` + `GetPlayerSummaries` + ringkasan achievement per game secara paralel via `task.Run` bila perlu, dengan fallback aman per game (`partial` jika salah satu endpoint gagal).
4. **Testing Offline (`tests/`):**
   - Pada `tests/tests.go`, tambahkan default `"STEAM_API_KEY": ""` dan `"STEAM_ID": ""` ke `laraveltest.Env(...)` agar semua test yang sudah ada tetap berjalan 100% offline dan cepat (`status: "disabled"`).
   - Buat `tests/feature/steam_test.go` menggunakan `laraveltest.Env(map[string]string{"STEAM_API_KEY": "test-key", "STEAM_ID": "76561198000000000"})` dan `httpclienttest.New(client).Respond(...)` untuk menguji skenario:
     1. Full sync (playtime + achievements + screenshot)
     2. Partial / game tanpa Steam achievements (`success: false`)
     3. Steam API HTTP `500` / network failure ➔ halaman tetap `200 OK` dengan fallback data hardcoded (`status: "fallback"`).

---

## 5. Spesifikasi UI Frontend (`resources/js/`)

1. **Dashboard (`Dashboard.tsx`):**
   - Jika `steamProfile` tersedia: tampilkan badge/pill profil Steam ringkas di header Hero (avatar, personaName, link ke `profileUrl`, plus indikator `steamSync.status`).
   - Pada setiap Game Card: jika `game.achievementSummary` ada (dan `total > 0`), tampilkan chip progres achievement (misal `18/32 Achievements (56%)`), dan jika `recentHoursPlayed > 0`, tampilkan badge `+12h / 2 wks`.
2. **Game Detail (`Games/Show.tsx`):**
   - **Hero Header:** Jika `game.steam?.storeUrl` ada, tampilkan tombol/link sekunder `"Open on Steam"` (buka di tab baru `target="_blank" rel="noreferrer"`).
   - **Tab Baru `"Achievements"`:**
     - Tampilkan ringkasan bar (`unlocked / total` + persentase) + badge status sinkronisasi Steam (`Synced`, `Partial`, `Fallback`, `Disabled`).
     - Search input + filter pill (`All`, `Unlocked`, `Locked`).
     - Grid kartu achievement: tampilkan `iconUrl` saat `achieved === true` atau `iconGrayUrl` (grayscale + redup) saat `false`, lengkap dengan `name`, `description`, dan `unlockedAt`.
     - Empty state ramah bila `achievements.length === 0` (menjelaskan apakah game belum memiliki Steam Achievements atau `STEAM_API_KEY` belum diisi / profil masih privat).
   - **Tab `"Media Gallery"`:**
     - Pertahankan Official Media dari `game.gallery`, dan tambahkan bagian **"Steam Community Screenshots"** bila `game.steam?.screenshots?.length > 0` (mendukung preview full-size di `MediaModal` serta link ke `sourceUrl` di Steam).
