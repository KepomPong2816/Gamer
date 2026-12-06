# Delivery Roadmap, Pembagian Tugas & Manajemen Risiko

Dokumen ini menjadi panduan eksekusi Project Manager untuk memastikan tim **Frontend** dan **Backend** dapat bekerja secara paralel, terukur, dan bebas hambatan (*zero blocker*).

---

## 1. Strategi Eksekusi Paralel (FE & BE Decoupling)

Karena seluruh data bersifat hardcoded dan kontrak Inertia Props sudah dikunci di [04-data-contract.md](04-data-contract.md), eksekusi dibagi ke dalam **3 Chat Terpisah** (**PM**, **Backend Laravel Go**, dan **Frontend React/Inertia**):
- **Urutan Kickoff (Sequential Gate):** **Chat Backend** berjalan lebih dulu pada **Sprint 0** untuk menginisialisasi `laravel new gamer-progress --go`, menerapkan Zero-DB, dan melakukan *mounting* aset. Setelah direktori proyek siap, **Chat Frontend** dan **Chat Backend** berjalan **paralel** dengan batas kepemilikan file yang ketat (lihat [05-multi-chat-handoff.md](05-multi-chat-handoff.md)).
- **Frontend Engineer** membangun seluruh komponen UI di atas *local mock fixture* (`resources/js/mocks/gamesMock.ts`) yang tipe datanya identik 100% dengan `GameSummary` & `GameDetail`.
- **Backend Engineer (Laravel Go)** menyusun struct Go (`data/`), handler Inertia (`handlers/`), route (`routes/`), dan feature tests (`tests/feature/`).
- Pada fase integrasi, mock fixture dilepas dan komponen React langsung menerima props dari handler Laravel Go.

```mermaid
flowchart TD
    S0["Sprint 0 (Chat Backend): laravel new --go, Zero-DB & Asset Mount"] --> FE1["Sprint 1 (Chat FE): AppLayout, Theme Tokens & Dashboard UI"]
    S0 --> BE1["Sprint 1 (Chat BE): Data Structs, 4 Game Catalog & Routing"]
    FE1 --> FE2["Sprint 2 (Chat FE): 4 Game Detail Pages & Media Modals"]
    BE1 --> BE2["Sprint 2 (Chat BE): Handlers, API, 404 & Go Feature Tests"]
    FE2 --> INT["Sprint 3 (Integrasi + PM Sign-Off): Hapus Mock, QA & Production Build"]
    BE2 --> INT
```

---

## 2. Roadmap Sprint

### Sprint 0 — Foundation & Alignment (Hari 1 — Dimulai oleh Chat Backend)
- **Tujuan:** Menyiapkan proyek Laravel Go, menonaktifkan database, dan menyiapkan akses aset lokal agar Chat Frontend bisa berjalan paralel.
- **Deliverables:**
  - Keputusan ADR-001 **Selesai: Laravel Go (`0.x` / `v0.1.1`) terpilih**.
  - Project diinisialisasi via `laravel new gamer-progress --go` dengan konfigurasi Zero-DB (`bootstrap/app.go`, `.env`, `tests/tests.go`).
  - Folder aset `d:\MyProject\Gamer\{StarSavior,GirlFrontline2,Endfield,WarThunder}` ter-mount ke `public/assets/games/{starsavior,gf2,endfield,warthunder}` (via junction lokal untuk dev).
  - Kontrak TypeScript (`resources/js/types/game.ts`) dikunci sesuai `04-data-contract.md`.

### Sprint 1 — Core Shell, Dashboard & Hardcoded Data Catalog (Hari 2–3)
- **Tujuan:** Aplikasi dapat dijalankan lokal (`laravel dev`), halaman `/` tampil penuh, dan seluruh data 4 game tersusun di backend.
- **Deliverables:**
  - **BE:** Struct/tipe data, 4 file data hardcoded game (`starsavior`, `gf2`, `endfield`, `warthunder`), shared props (`navGames`), route `/` & `/games/{slug}`.
  - **FE:** `AppLayout`, `Navbar` + Game Switcher, halaman `Dashboard.tsx` (KPI Strip, 4 Game Cards, Activity Timeline), serta halaman `Error.tsx` (404/500).

### Sprint 2 — 4 Tailored Game Detail Pages & Interactive UI (Hari 4–6)
- **Tujuan:** Seluruh halaman detail `/games/{slug}` fungsional dengan UI spesifik per game dan media interaktif.
- **Deliverables:**
  - **FE:** Hero header dinamis per game, Tab switcher (*Overview*, *Roster/Lineup*, *Milestones*, *Media Gallery*), filter & search client-side untuk Roster/Vehicle, serta Modal Video/Artwork Inspector.
  - **BE:** Melengkapi seluruh entry aset nyata dari `manifest.json` ke dalam data hardcoded, menambahkan endpoint opsional `/api/games` dan `/api/games/{slug}`, serta test otomasi handler.

### Sprint 3 — Integration, Optimasi Media & Production Readiness (Hari 7)
- **Tujuan:** Menghilangkan mock data, audit broken assets, optimasi loading media berat, dan verifikasi build produksi.
- **Deliverables:**
  - Audit seluruh URL gambar/video agar 100% mengembalikan `HTTP 200`.
  - Lolos `npm run check`, `npm run build`, `go vet ./...`, dan `go test ./...`.
  - Panduan singkat untuk Owner tentang cara update data progres dan mem-bundle aset terkurasi untuk deploy.

---

## 3. Matriks RACI

| Aktivitas | PM / Owner | Frontend Engineer | Backend Engineer |
| :--- | :---: | :---: | :---: |
| Keputusan Laravel Rust vs Go (ADR-001) | **A / R** | I | C |
| Definisi & Perubahan `04-data-contract.md` | **A** | **R** | **R** |
| Pengisian Nilai Progres Asli Game (Level, Roster, Kendaraan) | **A / R** | I | C |
| Konfigurasi Zero-DB & Route/Handler Inertia | I | I | **A / R** |
| UI/UX, Tema per Game, Filter, & Modal Media | I | **A / R** | I |
| Mounting & Kurasi Aset `public/assets/games/` | C | C | **A / R** |
| Testing E2E / Feature Test & Build Verification | **A** | **R** (FE Check) | **R** (BE Test) |

*(R = Responsible, A = Accountable, C = Consulted, I = Informed)*

---

## 4. Risk Register & Mitigasi

| ID | Risiko | Dampak | Probabilitas | Rencana Mitigasi |
| :--- | :--- | :--- | :---: | :--- |
| **R-01** | **Template baru `laravel new` masih mengaktifkan database (`DATABASE_URL`, `RefreshDatabase`, `auth.Session`)** sehingga aplikasi gagal boot/test tanpa Postgres. | Tinggi | Tinggi | Ikuti checklist wajib di [01-backend-architecture-no-db.md](../backend/01-backend-architecture-no-db.md) untuk menghapus seluruh wiring DB & mengganti `SESSION_DRIVER=cookie`. |
| **R-02** | **Ukuran aset video lokal sangat besar** (~50 MB/file di GF2 & ~13–53 MB/file di Endfield, total ratusan MB) membuat halaman lambat atau Vite build macet. | Tinggi | Tinggi | **Dilarang** menaruh aset game ke `resources/images/` (Vite). Sajikan langsung dari `public/assets/games/`. Gunakan `preload="none"`, poster image, dan putar video hanya di modal / klik user. |
| **R-03** | **StarSavior tidak memiliki file video lokal** (berdasarkan `manifest.json`, video menggunakan iframe YouTube). | Sedang | Pasti | FE menyediakan dukungan komponen media fleksibel (`type: "video" | "youtube" | "image"`). Untuk StarSavior, tampilkan hero image FHD + opsi tombol preview YouTube opsional. |
| **R-04** | **Ketidaksinkronan nama field JSON** antara struct Go dan TypeScript (misal `PascalCase` vs `camelCase`). | Sedang | Sedang | Seluruh properti JSON wajib memakai **`camelCase`** sesuai `04-data-contract.md` menggunakan struct tag `` `json:"camelCase"` `` di setiap struct Go. |
| **R-05** | **Laravel Go masih versi `0.x` (`v0.1.1` Beta)** sehingga ada potensi minor API drift saat update versi. | Rendah | Sedang | Kunci versi dependency di `go.mod` sesuai dokumentasi `GO-0.x (v0.1.1)` yang sudah tersedia lokal. |

---

## 5. Definition of Done (DoD)

Sebuah task atau sprint dinyatakan selesai apabila memenuhi seluruh kriteria berikut:
1. Kode mengikuti standar linting & formatting (`npm run check` lolos tanpa warning/error; `go vet ./...` bersih).
2. Tidak ada ketergantungan ke database runtime mana pun.
3. Seluruh aset yang direferensikan di UI benar-benar eksis dan dapat dimuat di browser tanpa `404`.
4. Halaman telah diuji pada viewport mobile dan desktop.
5. Automated test backend (`go test ./...`) lulus 100%.
