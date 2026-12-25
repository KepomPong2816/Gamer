# Multi-Chat Handoff & Coordination Guide (Laravel Go + React/Inertia)

Dokumen ini mengatur alur kerja **3 Chat Terpisah** agar **Project Manager (PM)**, **Backend Engineer (Laravel Go)**, dan **Frontend Engineer (React + Inertia + TypeScript)** dapat bekerja paralel tanpa konflik file atau salah kontrak.

---

## 1. Struktur 3 Chat & Batas Kepemilikan File (*File Ownership Matrix*)

| Chat / Role | Tanggung Jawab Utama | Area File yang Dimiliki (Boleh Edit) | Batas Larangan (Jangan Sentuh) |
| :--- | :--- | :--- | :--- |
| **Chat 1: Project Manager** *(Chat ini)* | Menjaga kesepakatan PRD, ADR (`Laravel Go`), Sprint Roadmap, & menyetujui perubahan Data Contract. | `docs/pm/*` | Tidak mengedit kode implementasi aplikasi di root maupun menulis kode FE/BE secara langsung. |
| **Chat 2: Backend Engineer** *(Laravel Go `0.x`)* | Scaffold proyek `--go`, setup Zero-DB, mounting aset lokal, data hardcoded 4 game, handler Inertia/API, & Go feature tests. | `main.go`, `bootstrap/`, `routes/`, `handlers/`, `data/`, `tests/`, `go.mod`, `.env`, `public/assets/games/`, `resources/views/app.html`, `docs/backend/*` | **Dilarang** mengedit `resources/js/` dan `resources/css/` (kecuali setup awal `laravel new`). |
| **Chat 3: Frontend Engineer** *(React + Inertia + TS)* | Tipe TS, layout, tema per game, halaman `Dashboard`, `Games/Show`, `Error`, komponen UI, filter client-side, & modal media. | `resources/js/`, `resources/css/`, `docs/frontend/*` | **Dilarang** mengedit file `.go`, `bootstrap/`, `routes/`, `handlers/`, `data/`, atau `tests/` Go. |

> [!IMPORTANT]
> **Aturan Single Source of Truth:** Jika Chat Backend atau Chat Frontend merasa perlu menambah/mengubah field JSON atau rute baru, perubahan harus diusulkan ke **Chat PM** untuk memperbarui [04-data-contract.md](04-data-contract.md) terlebih dahulu sebelum diterapkan di kedua sisi.

---

## 2. Urutan Eksekusi (Kickoff Gate)

```mermaid
flowchart LR
    T1["Tahap 1 (Sequential Gate): Jalankan Chat Backend untuk Sprint 0"] --> T2A["Tahap 2A (Paralel): Chat Backend lanjut Sprint 1-2"]
    T1 --> T2B["Tahap 2B (Paralel): Chat Frontend mulai Sprint 1-2"]
    T2A --> T3["Tahap 3: Integrasi, Hapus Mock FE, QA & Lapor ke Chat PM"]
    T2B --> T3
```

1. **Tahap 1 — Jalankan Chat Backend Lebih Dulu (Sprint 0):**  
   Minta Chat Backend membuat project di `d:\MyProject\Gamer` menggunakan `laravel new --go`, menerapkan konfigurasi Zero-DB, dan memasang junction `public/assets/games/{starsavior,gf2,endfield,warthunder}` menuju `d:\MyProject\Gamer\Assets\*`.
2. **Tahap 2 — Jalankan Chat Backend & Chat Frontend Secara Paralel:**  
   Begitu struktur proyek di `d:\MyProject\Gamer` sudah terbentuk, buka Chat Frontend dan jalankan secara paralel. Frontend memakai mock fixture (`resources/js/mocks/gamesMock.ts`) yang 100% sesuai `04-data-contract.md` sambil menunggu data Go lengkap.
3. **Tahap 3 — Integrasi & Verifikasi:**  
   Setelah Backend selesai mengisi seluruh data 4 game dan handler, minta Chat Frontend menghapus fallback mock dan melakukan uji integrasi penuh di `laravel dev`, lalu verifikasi `npm run check` + `go test ./...`.

---

## 3. Prompt Siap Pakai untuk Chat Backend (Copy-Paste)

```text
Kamu adalah Backend Engineer (Laravel Go 0.x / v0.1.1) untuk project Gamer Progress Tracker.

Keputusan PM sudah dikunci: kita menggunakan **Laravel Go (0.x)**, **100% tanpa database** (semua data hardcoded in-memory).
Target direktori aplikasi: `d:\MyProject\Gamer`

Baca dokumen berikut sebagai acuan wajib sebelum mulai:
1. Kontrak Data (Single Source of Truth): `d:\MyProject\Gamer\docs\pm\04-data-contract.md`
2. Arsitektur Zero-DB: `d:\MyProject\Gamer\docs\backend\01-backend-architecture-no-db.md`
3. Blueprint Laravel Go: `d:\MyProject\Gamer\docs\backend\03-laravel-go-blueprint.md`
4. Task & QA Backend: `d:\MyProject\Gamer\docs\backend\04-backend-tasks-and-qa.md`
5. Inventaris Aset Lokal (untuk path URL nyata): `d:\MyProject\Gamer\docs\frontend\03-asset-inventory-and-mapping.md`
6. Referensi resmi Laravel Go: `d:\MyProject\Dokumentasi Laravel\GO-0.x\`

Aturan File Ownership:
- Kamu HANYA mengelola file backend & infra: `main.go`, `bootstrap/`, `routes/`, `handlers/`, `data/`, `tests/`, `.env`, `go.mod`, `public/assets/games/`, dan `resources/views/app.html`.
- JANGAN mengubah kode React/TypeScript di `resources/js/` atau `resources/css/` setelah scaffold awal `laravel new`.
- Semua field JSON di struct Go wajib memakai tag `json:"camelCase"` sesuai persis dengan `04-data-contract.md`.

Tugas Pertama (Sprint 0):
Jalankan `BE-01`, `BE-02`, dan `BE-03`: inisialisasi `laravel new gamer-progress --go`, hapus seluruh ketergantungan DB/auth/RefreshDatabase, mount 4 folder aset ke `public/assets/games/`, lalu laporkan kesiapan Sprint 0 sebelum lanjut ke `BE-04` s/d `BE-13`.
```

---

## 4. Prompt Siap Pakai untuk Chat Frontend (Copy-Paste)

*(Jalankan prompt ini setelah Chat Backend mengonfirmasi Sprint 0 selesai dan struktur proyek di `d:\MyProject\Gamer` sudah tersedia.)*

```text
Kamu adalah Frontend Engineer (Inertia + React + TypeScript + Tailwind CSS) untuk project Gamer Progress Tracker.

Backend menggunakan Laravel Go (0.x), namun seluruh komunikasi kita dikunci melalui Inertia Props sesuai Data Contract.
Target direktori aplikasi: `d:\MyProject\Gamer`

Baca dokumen berikut sebagai acuan wajib sebelum mulai:
1. Kontrak Data (Single Source of Truth): `d:\MyProject\Gamer\docs\pm\04-data-contract.md`
2. Arsitektur Frontend: `d:\MyProject\Gamer\docs\frontend\01-frontend-architecture.md`
3. UI/UX & Design System: `d:\MyProject\Gamer\docs\frontend\02-ui-ux-and-design-system.md`
4. Inventaris & Mapping Aset Lokal: `d:\MyProject\Gamer\docs\frontend\03-asset-inventory-and-mapping.md`
5. Task & QA Frontend: `d:\MyProject\Gamer\docs\frontend\04-frontend-tasks-and-qa.md`

Aturan File Ownership & Performa:
- Kamu HANYA mengelola file frontend di `resources/js/` dan `resources/css/`.
- JANGAN mengubah file `.go`, `bootstrap/`, `routes/`, `handlers/`, `data/`, atau `tests/` Go.
- JANGAN meng-import file dari folder aset game ke Vite (`resources/images/`); gunakan URL publik `/assets/games/{starsavior,gf2,endfield,warthunder}/...`.
- Video `.mp4` (13–53 MB) wajib memakai `preload="none"` + poster image dan hanya dimuat saat user membuka modal/play.

Tugas Awal (Sprint 1 & Sprint 2 Frontend):
Mulai dari `FE-01` s/d `FE-08`: kunci `resources/js/types/game.ts`, buat mock fixture `gamesMock.ts` sesuai kontrak, bangun `AppLayout.tsx`, `Dashboard.tsx`, `Error.tsx`, dan kerangka `Games/Show.tsx`, lalu lanjut ke 4 modul view per game (`FE-09` s/d `FE-12`). Pastikan `npm run check` selalu lolos.
```

---

## 5. Template Sinkronisasi Kembali ke Chat PM

Gunakan format ringkas berikut jika Anda ingin melaporkan progres atau mengajukan perubahan kontrak dari Chat BE/FE kembali ke **Chat PM**:

```text
[Laporan ke PM]
Sumber Chat: Backend / Frontend
Task Selesai: (misal BE-01..BE-08 atau FE-01..FE-07)
Status Verifikasi: (hasil `go test ./...` atau `npm run check`)
Usulan Perubahan Kontrak / Blocker (jika ada): ...
```

---

## 6. Change Request CR-001: Integrasi Steam Web API (Hybrid Standard + Screenshots)

Kontrak data di [04-data-contract.md](04-data-contract.md) v1.1 dan spesifikasi di [06-steam-integration-spec.md](06-steam-integration-spec.md) bersifat **strictly additive (backward-compatible)**, sehingga **Chat Backend** dan **Chat Frontend** dapat langsung mengerjakan CR-001 secara **paralel**.

### 6.1 Prompt CR-001 untuk **Chat Backend**
```text
Ada Change Request resmi dari PM (CR-001): **Integrasi Steam Web API (Hybrid Standard + Public Screenshots)** untuk seluruh 4 game (`starsavior`: 3609080, `gf2` Darkwinter: 3347400, `endfield`: 4732690, `warthunder`: 236390).

Baca dokumen acuan wajib sebelum mulai:
1. Spesifikasi Steam CR-001: `d:\MyProject\Gamer\docs\pm\06-steam-integration-spec.md`
2. Kontrak Data v1.1: `d:\MyProject\Gamer\docs\pm\04-data-contract.md`
3. Referensi Laravel Go HTTP Client & Cache: `d:\MyProject\Dokumentasi Laravel\GO-0.x\05-digging-deeper\08-http-client.md` dan `02-cache.md`
4. Referensi Services: `d:\MyProject\Dokumentasi Laravel\GO-0.x\02-architecture-concepts\02-services.md`

Aturan File Ownership:
- Kamu HANYA mengelola file backend: `.env.example`, `bootstrap/app.go`, `services/`, `steam/` (package baru), `data/`, `handlers/`, dan `tests/`.
- JANGAN menyentuh `resources/js/` atau `resources/css/`.
- Jangan pernah membocorkan `STEAM_API_KEY` ke Inertia props atau `/api/*`.

Tugas Implementasi CR-001 Backend:
1. Update `data/types.go` sesuai Kontrak Data v1.1 (tambahkan `SteamAppID`, `RecentHoursPlayed`, `AchievementSummary` pada `GameSummary`; `Steam *SteamGameData` pada `GameDetail`; `SteamProfile`, `SteamSyncMeta`, `SteamAchievement`, `SteamScreenshot`; serta isi `SteamAppID` di 4 file `data/*.go`).
2. Buat package `steam/` (`types.go`, `client.go`, `screenshots.go`) menggunakan `httpclient.BaseURL(...)` + `cache.Remember` (`memory` TTL dari `STEAM_CACHE_TTL_MINUTES`), timeout dari `STEAM_HTTP_TIMEOUT_SECONDS`, dan graceful fallback jika env kosong / API error / profil privat.
3. Wire `Steam *steam.Client` ke `services/services.go` dan daftarkan `Services: services.New` di `bootstrap/app.go`.
4. Update `handlers/dashboard/dashboard.go`, `handlers/games/games.go`, dan `handlers/api/games.go` untuk meng-enrich data hardcoded dengan data live Steam dari `services.From(r).Steam`.
5. Update `.env.example` (dan tambahkan key placeholder di `.env` tanpa menghapus `APP_KEY`), set `STEAM_API_KEY=""` dan `STEAM_ID=""` di `tests/tests.go` agar test lama tetap offline, lalu tambahkan `tests/feature/steam_test.go` menggunakan `httpclienttest.New(client)` untuk menguji skenario synced, partial, dan error fallback.
6. Pastikan `go vet ./...` dan `go test ./...` lulus 100%.
```

### 6.2 Prompt CR-001 untuk **Chat Frontend**
```text
Ada Change Request resmi dari PM (CR-001): **Integrasi Steam Web API (Hybrid Standard + Public Screenshots)** dengan penambahan field opsional di Kontrak Data v1.1.

Baca dokumen acuan wajib sebelum mulai:
1. Kontrak Data v1.1: `d:\MyProject\Gamer\docs\pm\04-data-contract.md`
2. Spesifikasi Steam CR-001 (Bagian 5 — UI Frontend): `d:\MyProject\Gamer\docs\pm\06-steam-integration-spec.md`

Aturan File Ownership:
- Kamu HANYA mengelola file frontend di `resources/js/` dan `resources/css/`.
- JANGAN menyentuh file `.go`, `bootstrap/`, `services/`, `steam/`, `data/`, atau `tests/` Go.
- Semua field Steam bersifat opsional (`?`) dan bisa bernilai kosong/undefined saat `status: "disabled"` atau `"fallback"`. Pastikan UI tetap tampil rapi tanpa crash jika data Steam belum tersedia.

Tugas Implementasi CR-001 Frontend:
1. Update `resources/js/types/game.ts` sesuai Kontrak Data v1.1 (`SteamProfile`, `SteamSyncMeta`, `SteamAchievementSummary`, `SteamAchievement`, `SteamScreenshot`, `SteamGameData`, serta field tambahan di `GameSummary`, `GameDetail`, dan `DashboardPageProps`).
2. Update `resources/js/pages/Dashboard.tsx`:
   - Tampilkan pill profil Steam ringkas (avatar, `personaName`, status sinkronisasi) di bagian header Hero bila `steamProfile` tersedia.
   - Tampilkan chip progres achievement (`unlocked/total`) dan badge jam main 2 minggu terakhir (`recentHoursPlayed`) pada game card bila tersedia.
3. Update `resources/js/pages/Games/Show.tsx` dan komponen pendukung:
   - Tambahkan tombol link `"Open on Steam"` di Hero Header menggunakan `game.steam?.storeUrl`.
   - Tambahkan tab **"Achievements"** (progress bar ringkas, filter `All / Unlocked / Locked`, search bar, grid ikon berwarna/grayscale + tanggal unlock, serta empty state ramah jika kosong/disabled).
   - Pada tab **"Media Gallery"**, tampilkan sub-bagian **"Steam Community Screenshots"** jika `game.steam?.screenshots` tersedia (terhubung ke lightbox `MediaModal` + link ke `sourceUrl`).
4. Pastikan `npm run check` (`vp check`) dan `npm run build` lulus tanpa warning/error.
```
