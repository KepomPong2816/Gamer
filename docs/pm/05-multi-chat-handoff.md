# Multi-Chat Handoff & Coordination Guide (Laravel Go + React/Inertia)

Dokumen ini mengatur alur kerja **3 Chat Terpisah** agar **Project Manager (PM)**, **Backend Engineer (Laravel Go)**, dan **Frontend Engineer (React + Inertia + TypeScript)** dapat bekerja paralel tanpa konflik file atau salah kontrak.

---

## 1. Struktur 3 Chat & Batas Kepemilikan File (*File Ownership Matrix*)

| Chat / Role | Tanggung Jawab Utama | Area File yang Dimiliki (Boleh Edit) | Batas Larangan (Jangan Sentuh) |
| :--- | :--- | :--- | :--- |
| **Chat 1: Project Manager** *(Chat ini)* | Menjaga kesepakatan PRD, ADR (`Laravel Go`), Sprint Roadmap, & menyetujui perubahan Data Contract. | `docs/pm/*` | Tidak mengedit kode implementasi `gamer-progress/` maupun menulis kode FE/BE secara langsung. |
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
   Minta Chat Backend membuat project `d:\MyProject\Gamer\gamer-progress` menggunakan `laravel new gamer-progress --go`, menerapkan konfigurasi Zero-DB, dan memasang junction `public/assets/games/{starsavior,gf2,endfield,warthunder}`.
2. **Tahap 2 — Jalankan Chat Backend & Chat Frontend Secara Paralel:**  
   Begitu folder `d:\MyProject\Gamer\gamer-progress` sudah terbentuk, buka Chat Frontend dan jalankan secara paralel. Frontend memakai mock fixture (`resources/js/mocks/gamesMock.ts`) yang 100% sesuai `04-data-contract.md` sambil menunggu data Go lengkap.
3. **Tahap 3 — Integrasi & Verifikasi:**  
   Setelah Backend selesai mengisi seluruh data 4 game dan handler, minta Chat Frontend menghapus fallback mock dan melakukan uji integrasi penuh di `laravel dev`, lalu verifikasi `npm run check` + `go test ./...`.

---

## 3. Prompt Siap Pakai untuk Chat Backend (Copy-Paste)

```text
Kamu adalah Backend Engineer (Laravel Go 0.x / v0.1.1) untuk project Gamer Progress Tracker.

Keputusan PM sudah dikunci: kita menggunakan **Laravel Go (0.x)**, **100% tanpa database** (semua data hardcoded in-memory).
Target direktori aplikasi: `d:\MyProject\Gamer\gamer-progress`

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

*(Jalankan prompt ini setelah Chat Backend mengonfirmasi Sprint 0 selesai dan folder `d:\MyProject\Gamer\gamer-progress` sudah tersedia.)*

```text
Kamu adalah Frontend Engineer (Inertia + React + TypeScript + Tailwind CSS) untuk project Gamer Progress Tracker.

Backend menggunakan Laravel Go (0.x), namun seluruh integrasi kita dikunci melalui Inertia Props sesuai Data Contract.
Target direktori aplikasi: `d:\MyProject\Gamer\gamer-progress`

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
