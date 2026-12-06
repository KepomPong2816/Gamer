# Backend Architecture — Zero Database & Hardcoded Data Catalog (Laravel Go)

Dokumen ini mendefinisikan arsitektur backend untuk **Laravel Go (`0.x` / `v0.1.1`)**. Fokus utamanya adalah memastikan aplikasi berjalan **tanpa database sama sekali** (*zero-database*), memiliki data hardcoded yang mudah dirawat, dan menyajikan aset media lokal dengan efisien.

---

## 1. Request Lifecycle (Zero-DB Mode)

Laravel Go melayani request HTTP tanpa menyentuh driver database apa pun:

```mermaid
flowchart LR
    Req["HTTP Request"] --> Kernel["Laravel HTTP Kernel"]
    Kernel --> Health{"Path == /up ?"}
    Health -- "Ya" --> Ok200["200 OK Health"]
    Health -- "Tidak" --> Router{"Route Cocok?"}
    Router -- "Web Route (/ atau /games/{slug})" --> WebMW["Web Middleware (Cookie Session + CSRF + Inertia)"]
    WebMW --> Handler["Handler (Read In-Memory Game Catalog)"]
    Handler -- "Slug Valid" --> InertiaResp["Inertia Page / JSON Props"]
    Handler -- "Slug Invalid" --> Err404["404 Error Page"]
    Router -- "API Route (/api/games)" --> ApiHandler["Stateless JSON Handler"]
    Router -- "Tidak Cocok" --> PublicCheck{"Ada di public/ ?"}
    PublicCheck -- "Ya (mis. /assets/games/...)" --> StaticFile["Serve Static Media File"]
    PublicCheck -- "Tidak" --> Err404
```

---

## 2. Arsitektur Data Hardcoded (*In-Memory Catalog*)

Alih-alih menumpuk seluruh data 4 game dalam satu file raksasa, backend memisahkan data menjadi:
1. **Contract Types:** Definisi struct/enum yang field JSON-nya 100% cocok dengan `04-data-contract.md` (`camelCase`).
2. **Per-Game Data Modules:** 4 file terpisah (`starsavior`, `gf2`, `endfield`, `warthunder`). Ketika Owner ingin memperbarui level atau menambah karakter baru, Owner cukup mengedit 1 file game terkait.
3. **Catalog Aggregator (`AllGames`, `FindBySlug`, `DashboardProps`, `NavGames`):** Menghitung agregasi dashboard (`averageCompletion`, `totalMilestonesCompleted`, `totalTrackedUnits`, dan sorting `recentActivities`) secara otomatis di memori dari data 4 game tersebut. Dengan demikian, Owner tidak perlu menghitung ulang angka ringkasan Dashboard secara manual.

---

## 3. Checklist Wajib Menonaktifkan Database (Zero-DB Trap Prevention)

Proyek baru hasil `laravel new --go` secara default mengasumsikan adanya PostgreSQL (`DATABASE_URL`), tabel `sessions`, tabel `users`, serta `RefreshDatabase` di test suite. **Backend Engineer wajib melakukan 5 langkah berikut** agar aplikasi benar-benar bebas DB:

1. **Konfigurasi `.env` & `.env.example`:**
   - Hapus atau kosongkan `DATABASE_URL`.
   - Ubah session, cache, dan queue ke mode non-database:
     ```ini
     APP_NAME="Gamer Progress"
     APP_ENV=local
     APP_DEBUG=true
     APP_URL=http://127.0.0.1:8000

     SESSION_DRIVER=cookie
     CACHE_STORE=memory
     QUEUE_CONNECTION=sync
     ```
   *(Catatan: `SESSION_DRIVER=cookie` menyimpan sesi terenkripsi di cookie tanpa tabel `sessions`, cocok karena aplikasi ini read-only dan tidak menyimpan payload besar di session.)*
2. **Hapus Wiring Auth, DB Drivers & Migrations (`bootstrap/app.go`):**
   - Jangan daftarkan `auth.Session[models.User]{}`, `postgres.Driver`, ataupun `migrations.All` di `bootstrap.Options()`.
3. **Bersihkan File Scaffold Bawaan & Jalankan `go mod tidy`:**
   - Hapus file scaffold database bawaan yang tidak terpakai (`models/user.go`, `database/migrations/*`, `database/seeders/*`, `database/factories/*`, dan `tests/feature/welcome_test.go` jika masih mengacu ke `User`/DB), lalu jalankan `go mod tidy` agar dependency Postgres terlepas.
4. **Hapus `RefreshDatabase` di Test Harness (`tests/tests.go`):**
   - Pastikan `tests.New` tidak memanggil `laraveltest.RefreshDatabase` saat menjalankan `go test ./...`.
5. **Static Asset Serving:**
   - Pastikan folder `public/assets/games/` tersedia sebelum server dijalankan.

---

## 4. Strategi Mounting Aset Statis (`public/assets/games/`)

Pada Windows saat pengembangan lokal, kita tidak perlu menduplikasi ~700 MB file dari `d:\MyProject\Gamer\Assets\` ke dalam `public/`. Gunakan **Directory Junction** (atau copy skrip untuk build produksi):

### 4.1 Opsi Development Lokal (Windows PowerShell — Zero Disk Duplication)
Jalankan dari root folder proyek (`d:\MyProject\Gamer`):

```powershell
New-Item -ItemType Directory -Force -Path "public\assets\games" | Out-Null

cmd /c mklink /J "public\assets\games\starsavior" "D:\MyProject\Gamer\Assets\StarSavior"
cmd /c mklink /J "public\assets\games\gf2"        "D:\MyProject\Gamer\Assets\GirlFrontline2"
cmd /c mklink /J "public\assets\games\endfield"   "D:\MyProject\Gamer\Assets\Endfield"
cmd /c mklink /J "public\assets\games\warthunder" "D:\MyProject\Gamer\Assets\WarThunder"
```

Setelah junction aktif, Laravel akan otomatis menyajikan:
- `http://127.0.0.1:8000/assets/games/starsavior/images/main-bg-fhd-KIhOYmf8.avif`
- `http://127.0.0.1:8000/assets/games/gf2/exilium/images/head-Faelynn_37f8802e09.png`
- `http://127.0.0.1:8000/assets/games/endfield/images/perlica.871dcf57.png`
- `http://127.0.0.1:8000/assets/games/warthunder/videos/reel-2023.mp4`

### 4.2 Opsi Deployment Produksi
Saat packaging untuk deployment (Docker / VPS / Laravel Cloud), salin hanya file aset yang direferensikan oleh modul `data/*` ke dalam `public/assets/games/` agar artifact deployment tetap ringan.
