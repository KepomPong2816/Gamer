# ADR-001: Arsitektur Sistem & Evaluasi Framework (Laravel Rust vs Laravel Go)

**ID Keputusan:** ADR-001  
**Status:** Accepted — Laravel Go (`0.x` / `v0.1.1`)  
**Tanggal:** 2026-12-07  
**Pihak Terkait:** Project Manager, Backend Engineer, Frontend Engineer

---

## 1. Konteks Arsitektur

Aplikasi **Gamer Progress Tracker** membutuhkan web server yang:
1. Menyajikan halaman SPA modern berbasis **Inertia + React + TypeScript + Tailwind CSS**.
2. Menampung data progres 4 game secara **hardcoded (tanpa database)**.
3. Menyajikan ratusan aset statis (`.avif`, `.webp`, `.png`, `.jpg`, `.svg`, dan video `.mp4` berukuran 4–53 MB) dari direktori `public/assets/games/`.

Berdasarkan dokumentasi resmi yang tersedia (`RUST-0.x` v0.1.5 dan `GO-0.x` v0.1.1), **kedua framework Laravel tersebut memiliki lapisan Frontend yang identik**. Artinya, komponen React di `resources/js/` tidak bergantung pada bahasa pemrograman backend selama keduanya mematuhi **Data Contract** yang sama.

```mermaid
flowchart LR
    Browser["Browser Client (React + Inertia + Tailwind)"]
    Assets["Static Media (public/assets/games/*)"]

    subgraph Backend["Backend Terpilih (ADR-001 Accepted)"]
        Go["Laravel Go 0.x (net/http)"]
    end

    Data["Hardcoded Game Catalog (In-Memory Go Structs)"]

    Browser -- "GET / atau /games/{slug} (Inertia)" --> Backend
    Backend -- "JSON Props sesuai Data Contract" --> Browser
    Browser -- "GET /assets/games/... (Direct Static File)" --> Assets
    Backend --> Data
```

---

## 2. Perbandingan Teknis: Laravel Rust (`0.x v0.1.5`) vs Laravel Go (`0.x v0.1.1`)

| Aspek Evaluasi | Laravel Rust (`0.x` / `v0.1.5`) | Laravel Go (`0.x` / `v0.1.1`) |
| :--- | :--- | :--- |
| **Runtime & Fondasi HTTP** | Dibangun di atas **Axum** dan **Tokio** (async runtime). Throughput sangat tinggi dan zero-GC. | Dibangun di atas **`net/http`** standar Go (goroutine per request). Sangat stabil dan idiomatik. |
| **Prasyarat Toolchain** | Rust `1.99+` (`rustup`), Node.js LTS, Git, Laravel CLI. | Go `1.27+`, Node.js LTS, Git, Laravel CLI. |
| **Kecepatan Compile & Dev Loop** | Lebih lambat saat cold build / perubahan struct besar karena kompilasi crate Rust (`cargo`), meski incremental build terbantu `laravel dev`. | Sangat cepat (hitungan detik). Saat mengedit file data hardcoded game di `data/*.go`, rebuild & restart server hampir instan. |
| **Ergonomi Data Hardcoded** | Sangat kuat dengan `#[derive(Serialize, Clone)]`, enum ber-tag `#[serde(tag = "...")]`, dan `LazyLock` / slice statis (`&'static [...]`). | Sangat ringkas dan mudah dibaca manusia menggunakan struct literal Go (`[]GameDetail{...}`) tanpa lifetime atau macro boilerplate. |
| **Type Safety & Validasi Route** | Sangat ketat di compile-time; bahkan route parameter bisa di-parse langsung ke `enum GameSlug` lewat `Params<GameSlug>` (otomatis `404` jika slug tidak cocok). | Type-safe pada struct `inertia.Page` (`inertia.RenderPage`), parameter dibaca via `r.PathValue("slug")` + constraint `routing.In(...)` pada definisi route. |
| **Zero-DB Compatibility** | Sangat mudah: hapus DB driver/migrations di `src/app.rs`, set `SESSION_DRIVER=cookie` & `CACHE_STORE=memory`. | Sangat mudah: hapus DB `Drivers`/`migrations.All`/`auth.Session` di `bootstrap/app.go`, set `SESSION_DRIVER=cookie` & `CACHE_STORE=memory`. |
| **Embedding Views & Static Serving** | Views di `resources/views`, file statis di `public/` dilayani otomatis jika route tidak cocok. | `resources/resources.go` meng-embed `resources/views` ke single binary via `//go:embed`; file statis di `public/` dilayani otomatis. |
| **Deployment Binary & RAM** | Single binary kecil dengan konsumsi RAM sangat rendah (ideal untuk container/VPS mikro). | Single binary mandiri (`go build -o app .`) dengan konsumsi RAM rendah dan cross-compilation mudah. |
| **Status Kematangan** | Beta `v0.1.5` (API dapat berubah sebelum `1.0`). | Beta `v0.1.1` (API dapat berubah sebelum `1.0`). |

---

## 3. Analisis Dampak terhadap Role Tim

### 3.1 Dampak ke Frontend Engineer
**Nol (0%) perbedaan kode React/TypeScript.**
- Baik Rust maupun Go memanggil Vite Plus dengan entry point `resources/js/app.tsx` dan `resources/js/pages/{Component}.tsx`.
- Baik Rust maupun Go memakai Tailwind CSS dan Inertia v3.
- Satu-satunya perbedaan kecil hanya di template root HTML `resources/views/app.html` (`{{ vite(...) }}` di Rust vs `{{vite ...}}` di Go), yang menjadi tanggung jawab setup awal Backend/Infra.

### 3.2 Dampak ke Owner (Maintenance Data Hardcoded)
Karena tidak ada database, Owner akan memperbarui file data di repository setiap kali ada progres baru di game:
- Pada **Laravel Go**, mengedit struct literal di `data/starsavior.go` atau `data/warthunder.go` terasa sangat mirip dengan mengedit JSON/TypeScript object dan langsung live dalam ~1–2 detik saat `laravel dev`.
- Pada **Laravel Rust**, mengedit `src/data/star_savior.rs` memberi jaminan compile-time penuh (misalnya enum elemen/status tidak mungkin typo), dengan waktu recompile incremental yang sedikit lebih lama daripada Go.

---

## 4. Rekomendasi Project Manager

1. **Rekomendasi Utama (Default): Laravel Go (`0.x v0.1.1`)**  
   Cocok jika prioritas utama adalah **kecepatan iterasi (*developer velocity*)**, kemudahan menyunting file data hardcoded oleh Owner tanpa perlu memikirkan ownership/lifetime Rust (`.to_string()`, `Cow<'static, str>`, atau `LazyLock`), serta waktu rebuild super cepat saat menggunakan `laravel dev`.
2. **Alternatif Kuat: Laravel Rust (`0.x v0.1.5`)**  
   Pilih opsi ini jika tim/Owner ingin **eksplorasi ekosistem Rust**, menginginkan pemodelan *discriminated union* (`enum GameSpecificData`) yang paling ketat secara tipe data, atau menargetkan footprint memori terkecil di server produksi.

---

## 5. Keputusan Final (Accepted Sign-Off — 2026-12-07)

Owner telah mengunci pilihan arsitektur backend untuk proyek ini:
- [x] **Opsi A — Laravel Go (`--go`, `0.x` / `v0.1.1`)** — **DIPILIH / ACCEPTED (2026-12-07)**
- [ ] **Opsi B — Laravel Rust (`--rust`)** — *Tidak Dipilih / Diarsipkan sebagai referensi*

> [!NOTE]
> Pekerjaan implementasi kini dilanjutkan dengan pola **Multi-Chat Terpisah** (Chat ini sebagai **PM**, serta chat terpisah untuk **Backend Laravel Go** dan **Frontend React/Inertia**) dengan berpedoman pada [Data Contract (04-data-contract.md)](04-data-contract.md) dan [Multi-Chat Handoff (05-multi-chat-handoff.md)](05-multi-chat-handoff.md).
