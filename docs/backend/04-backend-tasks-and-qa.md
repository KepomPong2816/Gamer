# Backend Tasks, Panduan Maintenance Data & QA Checklist (Laravel Go)

Dokumen kerja untuk **Backend Engineer (Laravel Go `0.x` / `v0.1.1`)** serta panduan praktis bagi Owner dalam memperbarui progres game.

> [!IMPORTANT]
> **File Ownership Boundary (Multi-Chat):**
> Chat Backend **hanya** mengelola `main.go`, `bootstrap/`, `routes/`, `handlers/`, `data/`, `tests/`, `.env`, `go.mod`, `public/assets/games/`, dan `resources/views/app.html`. **Jangan** mengubah `resources/js/` atau `resources/css/` setelah scaffold awal `laravel new --go`.

---

## 1. Daftar Task Backend (`BE-01` s/d `BE-14`)

| ID | Task | Dependensi | Prioritas | Output / Deliverable |
| :--- | :--- | :--- | :---: | :--- |
| **BE-01** | Inisialisasi proyek (`laravel new gamer-progress --go`) | ADR-001 (Accepted) | P0 | Kerangka proyek Laravel Go |
| **BE-02** | Terapkan konfigurasi Zero-DB (`.env`, hapus DB driver/migrations/auth, `go mod tidy`, update `tests/tests.go`) | `BE-01` | P0 | Server & test jalan tanpa Postgres/SQLite |
| **BE-03** | Mount 4 folder aset lokal ke `public/assets/games/{slug}` (Sprint 0 Gate) | `BE-01` | P0 | Aset dapat diakses via HTTP `/assets/games/...` |
| **BE-04** | Buat definisi struct Go matching `04-data-contract.md` (`json:"camelCase"`) | `04-data-contract` | P0 | `data/types.go` |
| **BE-05** | Isi data hardcoded **StarSavior** dengan path aset terverifikasi | `BE-04`, `03-asset-inventory` | P0 | `data/starsavior.go` |
| **BE-06** | Isi data hardcoded **GF2: Exilium** (Faelynn, Koleda, Mityl, Soppo, Welrod + video) | `BE-04`, `03-asset-inventory` | P0 | `data/gf2.go` |
| **BE-07** | Isi data hardcoded **Arknights: Endfield** (Operator roster, AIC base, videos) | `BE-04`, `03-asset-inventory` | P0 | `data/endfield.go` |
| **BE-08** | Isi data hardcoded **War Thunder** (Branches, flags, vehicle BR lineup, reel video) | `BE-04`, `03-asset-inventory` | P0 | `data/warthunder.go` |
| **BE-09** | Bangun aggregator catalog (`AllGames`, `NavGames`, `DashboardProps`, `FindBySlug`) | `BE-05`..`BE-08` | P0 | `data/catalog.go` |
| **BE-10** | Implementasi `share` pada `inertia.Middleware` di `bootstrap/app.go` | `BE-09` | P0 | Shared `appName`, `lastUpdated`, `navGames` |
| **BE-11** | Implementasi handler `Dashboard` (`/`), `Games/Show` (`/games/{slug}`), & `route.Fallback` (`404`) | `BE-09`, `BE-10` | P0 | `handlers/*` & `routes/web.go` aktif |
| **BE-12** | Implementasi opsional API JSON (`GET /api/games`, `GET /api/games/{slug}`) | `BE-09` | P2 | `routes/api.go` & `handlers/api/games.go` |
| **BE-13** | Tulis feature test untuk `/`, 4 slug valid, slug invalid `404`, fallback `404`, & `/up` | `BE-11` | P0 | `tests/feature/games_test.go` |
| **BE-14** | Verifikasi integrasi dengan Frontend & build single binary produksi | `BE-13`, `FE-14` | P0 | Sign-off QA Backend |

---

## 2. Panduan Owner: Cara Memperbarui Progres Game

Karena tidak ada database, memperbarui progres permainan dilakukan langsung di file data hardcoded:

1. **Buka file game yang ingin diubah:**
   - `data/<game>.go` (`starsavior.go`, `gf2.go`, `endfield.go`, atau `warthunder.go`)
2. **Ubah nilai yang relevan:**
   - `CompletionPercent` (0–100)
   - `AccountRankLabel` (misal naik dari `"Commander Lv. 56"` ke `"Commander Lv. 58"`)
   - `CurrentObjective`
   - Tambah/ubah entry pada daftar unit (`Saviors`, `Dolls`, `Operators`, `FeaturedVehicles`) atau `Milestones`.
3. **Update `LastUpdated` & `RecentActivities` di `data/catalog.go`:**
   - Tambahkan catatan pencapaian baru di daftar aktivitas terbaru agar muncul di Timeline Dashboard.
4. **Verifikasi cepat:**
   - Jalankan `go vet ./...` dan `go test ./...` untuk memastikan tidak ada kesalahan sintaks/tipe data.
   - Jalankan `laravel dev` dan cek tampilan langsung di browser.

---

## 3. Checklist QA Backend (Wajib Lolos Sebelum Release)

### A. Zero-Database Proof
- [ ] Pastikan `.env` tidak memiliki `DATABASE_URL` dan tidak ada service database lokal yang dibutuhkan untuk menjalankan server.
- [ ] `go vet ./...` dan `go test ./...` (serta `go test -race ./...`) berjalan sukses dan mengembalikan status lulus 100%.

### B. Routing & Status Codes
- [ ] `laravel route:list` menampilkan route `/`, `/games/{slug}`, `/up`, dan (opsional) `/api/games*`.
- [ ] `GET /` mengembalikan `200 OK` dengan Inertia component `"Dashboard"`.
- [ ] `GET /games/starsavior`, `/games/gf2`, `/games/endfield`, `/games/warthunder` masing-masing mengembalikan `200 OK` dengan Inertia component `"Games/Show"`.
- [ ] `GET /games/tidak-ada` dan URL tak dikenal (via `route.Fallback`) mengembalikan `404 Not Found` (bukan `500 Internal Server Error`).
- [ ] `GET /up` mengembalikan `200 OK`.

### C. Kesesuaian Kontrak Data (`04-data-contract.md`)
- [ ] Periksa output JSON dari `/api/games/{slug}` (atau header `X-Inertia: true`): seluruh key menggunakan **`camelCase`**, dan nilai `details.kind` persis salah satu dari `"starsavior" | "gf2" | "endfield" | "warthunder"`.
- [ ] Seluruh URL gambar/video pada data hardcoded diawali `/assets/games/<slug>/...` dan file fisiknya merespons `200 OK` ketika diakses via browser/HTTP.

### D. Production Build Verification
- [ ] `npm run build` selesai sukses, lalu binary rilis (`go build -o app . && ./app`) dapat start dan melayani halaman `/` beserta aset statisnya dengan `APP_DEBUG=false`.
