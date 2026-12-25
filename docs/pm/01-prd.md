# Product Requirements Document (PRD) — Gamer Progress Tracker

**Versi Dokumen:** 1.2 (CR-001: Steam Web API Hybrid Sync)  
**Status:** Approved — Ready for Execution (Laravel Go)  
**Role Penyusun:** Project Manager  
**Target Stack:** Laravel Go (`0.x` / `v0.1.1`) + Inertia (React + TypeScript + Tailwind CSS)

---

## 1. Visi & Tujuan Produk

### 1.1 Latar Belakang
Pemilik (*Project Owner*) sedang memainkan empat judul game dengan genre dan sistem progres yang sangat berbeda (**StarSavior**, **Girls' Frontline 2: Exilium**, **Arknights: Endfield**, dan **War Thunder**), serta telah mengumpulkan seluruh aset visual resmi (gambar karakter, operator, kendaraan tempur, banner, ikon, dan video trailer/karakter) secara lokal. Dibutuhkan sebuah aplikasi web showcase pribadi yang elegan, cepat, dan terstruktur untuk memamerkan dan mencatat progres terkini dari keempat game tersebut.

### 1.2 Tujuan Utama
1. Menyajikan dashboard terpusat yang merangkum progres keseluruhan lintas 4 game secara visual dan informatif.
2. Menyediakan halaman detail khusus (*tailored view*) untuk masing-masing game dengan terminologi, metrik, dan galeri aset yang sesuai dengan identitas game tersebut.
3. Berjalan **100% tanpa database** (*zero-database footprint*): seluruh data di-hardcode di backend sehingga aplikasi ringan, deterministik, bebas biaya maintenance database, dan siap deploy sebagai single binary + static assets.
4. Menjaga desain kontrak data yang bersih dengan backend **Laravel Go (`0.x` / `v0.1.1`)** dan pemisahan tanggung jawab yang jelas terhadap UI Frontend (Inertia + React).

### 1.3 Non-Goals (Di Luar Ruang Lingkup v1.0)
- **Tidak ada Database / Persistence Runtime:** Tidak ada CRUD form, admin panel web, SQLite, PostgreSQL, atau Redis. Perubahan data dilakukan langsung di file data kode sumber.
- **Tidak ada Autentikasi / Multi-User:** Tidak ada sistem login, register, atau role user. Semua halaman bersifat publik (*read-only showcase*).
- **Tidak ada Sinkronisasi API Server In-Game:** Statistik internal masing-masing game (level komandan/endministrator, story chapter, roster karakter/kendaraan, AIC Factory, dan tech tree) tetap diinput manual di `data/*.go`. Sinkronisasi API eksternal dibatasi pada **Steam Web API (Read-Only)** untuk data tingkat platform Steam.

---

## 2. Target Pengguna & User Flows

| Persona | Deskripsi | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Owner (Player & Maintainer)** | Pemilik akun game yang memperbarui progres berkala. | Struktur data per game yang terpisah rapi di kode sumber agar pembaruan level, karakter baru, atau kendaraan baru memakan waktu < 2 menit. |
| **Visitor (Teman / Komunitas / Recruiter)** | Pengunjung yang melihat portofolio & pencapaian gaming Owner. | Navigasi cepat antar game, tampilan visual imersif menggunakan aset asli, serta informasi progres yang mudah dibaca di desktop maupun mobile. |

### Alur Pengguna Utama (Visitor Flow)
1. Pengunjung membuka `/` (**Dashboard Overview**).
2. Melihat ringkasan statistik agregat (total game aktif, rata-rata progres, total unit/kendaraan unggulan, timeline pencapaian terbaru).
3. Mengklik salah satu dari 4 kartu game (atau menggunakan Game Switcher di navbar) untuk berpindah secara instan (*Inertia SPA transition + prefetch*) ke `/games/{slug}`.
4. Di halaman detail game, pengunjung dapat melihat hero banner/video preview, tab **Overview & Story/Campaign**, **Roster / Lineup** (dengan filter/search client-side dan modal detail unit), **Milestones**, serta **Media Gallery**.

---

## 3. Kebutuhan Fungsional (Functional Requirements)

### 3.1 Halaman Global & Dashboard Overview (`/`)
- **FR-01 — Top Navigation & Game Switcher:** Navbar persisten berisi logo aplikasi, link ke Dashboard (`/`), dan quick-switch tab untuk 4 game (`StarSavior`, `GF2: Exilium`, `Endfield`, `War Thunder`) dengan indikator game aktif.
- **FR-02 — Aggregate KPI Strip:** Menampilkan ringkasan metrik lintas game (Jumlah Game Aktif: `4`, Rata-rata Completion `%`, Total Milestone Tercapai, Total Koleksi Utama yang Dilacak).
- **FR-03 — 4-Card Game Showcase Grid:** Setiap kartu menampilkan key art, logo/ikon game, status bermain (*Active Main*, *Story Catch-up*, *Grinding*, dll.), persentase progres keseluruhan, badge rank/level akun, dan ringkasan target aktif saat ini.
- **FR-04 — Recent Progress Timeline:** Daftar kronologis hardcoded berisi pencapaian terbaru lintas 4 game (misal: menyelesaikan chapter baru, menaikkan level karakter/operator, atau riset kendaraan baru).

### 3.2 Modul Game 1: StarSavior (`/games/starsavior`)
- **FR-SS-01 — Hero & Identity:** Menampilkan banner FHD (`main-bg-fhd-KIhOYmf8.avif`), logo resmi (`main-logo-en-BoKuiTCl.avif`), dan tema astral biru-emas.
- **FR-SS-02 — Journey & Story Progress:** Menampilkan progres chapter/journey (menggunakan ilustrasi `journey_01` s/d `journey_04`) beserta status penyelesaian.
- **FR-SS-03 — Featured Savior Roster:** Menampilkan 5 karakter Savior yang asetnya tersedia di `manifest.json` (lengkap dengan thumbnail, standing art desktop/mobile, background art, status build/rank, dan role).
- **FR-SS-04 — Active Event & Video Note:** Menampilkan banner event (`event-019d053e-9585-70cf-b213-98ad6590993a.png`) serta tombol/embed opsional YouTube PV (karena aset lokal StarSavior tidak menyertakan file `.mp4`).

### 3.3 Modul Game 2: Girls' Frontline 2: Exilium (`/games/gf2`)
- **FR-GF2-01 — Hero & Commander Profile:** Menampilkan Commander Level, server/status akun, dan banner utama dengan latar `bg_ab4d61ac33.png` / `loading-bg_f4ad41e9c5.jpg` serta logo `logo-200.png` / `GF2EXILIUM_c97e91ecec.png`.
- **FR-GF2-02 — Campaign & Mode Progress:** Progres Story Campaign, Weekly Boss / Peak Value Assessment, dan Target Resource.
- **FR-GF2-03 — T-Doll Squad Roster & Video Preview:** Menampilkan squad utama berbasis aset karakter terverifikasi: **Faelynn**, **Koleda**, **Mityl**, **Soppo**, dan **Welrod** (`head-*` untuk avatar, `ilus-*` untuk full portrait, dan modal video opsional untuk memutar `roles-video-*.mp4` secara *on-demand*).
- **FR-GF2-04 — Supplementary Store/Promo Gallery:** Galeri kurasi dari folder `store/images/` yang dimuat secara *lazy* pada tab Media.

### 3.4 Modul Game 3: Arknights: Endfield (`/games/endfield`)
- **FR-EF-01 — Hero & Endministrator Profile:** Menampilkan Endministrator Level, status eksplorasi **Talos-II**, dan branding `logo.fc8e2a3c.png` + `title.1457e7b3acf74f0a6213.svg`.
- **FR-EF-02 — AIC Factory & Base Metrics:** Metrik khusus Endfield berupa status pembangunan fasilitas AIC Factory, power grid/eksplorasi zona, dan target protokol mingguan.
- **FR-EF-03 — Operator Roster:** Daftar operator dengan filter kelas/elemen client-side menggunakan aset operator terverifikasi (`perlica`, `chen`, `ember`, `laevatain`, `wulfgard`, `avywenna`, `gilberta`, `yvonne`, `akekuri`, dll. — avatar kecil + full artwork).
- **FR-EF-04 — Cinematic Showcase Tab:** Akses *on-demand* ke video showcase pilihan dari `Endfield/videos/` (`01.1e0eb1.mp4` s/d `04.7beddb.mp4`) dengan `preload="none"` agar tidak membebani pemuatan awal halaman.

### 3.5 Modul Game 4: War Thunder (`/games/warthunder`)
- **FR-WT-01 — Hero & Service Record:** Menampilkan Level Akun, Silver Lions / Research Target, dan latar/trailer `poster.jpg` + opsi putar `reel-2023.mp4` (`reel-2023.webm`).
- **FR-WT-02 — Nation & Tech Tree Progress:** Progress bar per cabang tempur (**Aviation**, **Ground Forces**, **Naval**, **Helicopters**) dan negara yang dimainkan (dilengkapi flag/ikon dari `WarThunder/icons/`).
- **FR-WT-03 — Featured Vehicle Lineup:** Kartu kendaraan dengan **Battle Rating (BR)**, **Rank/Tier**, status **Spaded / Researched**, menggunakan gambar kendaraan terverifikasi (`F_35A`, `Mirage 2000`, `T-34 1941`, `T-34-85`, `Panzerjager Panther G2`, `Submarine/Navy`).

### 3.6 Error Handling & API Opsional
- **FR-ERR-01 — Custom 404 Page:** Mengakses `/games/{invalid-slug}` wajib mengembalikan HTTP `404` dan merender komponen Inertia `"Error"` dengan tombol kembali ke Dashboard.
- **FR-API-01 — Read-Only JSON Endpoints (Opsional / Pendukung):** Menyediakan `GET /api/games`, `GET /api/games/{slug}`, dan health check `GET /up` untuk kebutuhan inspeksi data atau integrasi eksternal.

### 3.7 Integrasi Steam Web API — Hybrid Auto-Sync (`CR-001`)
- **FR-STM-01 — AppID Mapping (Semua 4 Game via Steam):** Mendukung sinkronisasi read-only dari akun Steam publik Owner untuk keempat game: `StarSavior` (`3609080`), `GF2: Exilium — Darkwinter` (`3347400`), `Arknights: Endfield` (`4732690`), dan `War Thunder` (`236390`).
- **FR-STM-02 — Playtime & Last Played Auto-Sync:** Memperbarui `hoursPlayed`, `recentHoursPlayed` (2 minggu terakhir), dan `lastPlayed` secara otomatis dari `IPlayerService/GetOwnedGames/v1/` (dengan `include_played_free_games=1`).
- **FR-STM-03 — Steam Achievements:** Menampilkan ringkasan progres achievement (`unlocked / total`, `%`) di kartu Dashboard dan tab khusus **Achievements** pada `/games/{slug}` (daftar lengkap dari `GetPlayerAchievements` + `GetSchemaForGame`, filter `All / Unlocked / Locked`, serta pencarian).
- **FR-STM-04 — Public Steam Screenshots (Best-Effort):** Mengambil screenshot publik terbaru dari halaman Steam Community per `appid` dan menampilkannya di tab **Media Gallery** (dengan click-to-zoom di modal serta link sumber Steam).
- **FR-STM-05 — Steam Profile Badge & Graceful Fallback:** Menampilkan avatar/nama profil Steam di Dashboard bila tersedia. Jika `STEAM_API_KEY` / `STEAM_ID` belum diisi, profil privat, atau API Steam gagal/timeout, aplikasi **tetap berjalan normal 100%** menggunakan data hardcoded di `data/*.go`.

---

## 4. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kategori | Target / Batasan |
| :--- | :--- |
| **Arsitektur Data** | 100% *in-memory hardcoded* di backend tanpa database; data Steam disinkronkan secara *read-only* dan disimpan sementara di `CACHE_STORE=memory`. |
| **Resiliensi API Eksternal** | Request Steam HTTP memakai timeout ketat (`5s`), memory cache (default TTL `15 menit`), dan graceful fallback agar halaman tidak pernah error `500` saat Steam down. Test suite memakai `httpclienttest` (100% offline). |
| **Performa Halaman** | Initial HTML/JS load ringan; tidak ada file video `.mp4` (13–53 MB) yang auto-download saat page load (`preload="none"`, lazy modal/tab). |
| **Asset Loading** | Gambar galeri menggunakan `loading="lazy"` dan `decoding="async"`. Aset disajikan dari `public/assets/games/` tanpa melalui bundler Vite. |
| **Responsivitas** | Layout teruji di Mobile (`375px`), Tablet (`768px`), dan Desktop (`1280px–1920px`). |
| **Aksesibilitas** | Kontras teks memenuhi WCAG AA pada tema gelap; kontrol media mendukung keyboard navigation & menghormati `prefers-reduced-motion`. |
| **Type Safety & Linting** | Frontend wajib lolos `npm run check` tanpa error TypeScript/lint. Backend Laravel Go wajib lolos `go test ./...` dan `go vet ./...`. |

---

## 5. Acceptance Criteria Tingkat Produk

1. **Zero-DB Verification:** Aplikasi berjalan lancar dengan `laravel dev` meskipun tidak ada PostgreSQL/MySQL/SQLite aktif di mesin lokal.
2. **4-Game Completeness:** Keempat rute `/games/starsavior`, `/games/gf2`, `/games/endfield`, dan `/games/warthunder` menampilkan data unik dan aset asli yang 100% ter-load (`HTTP 200`, nol *broken image*).
3. **Interactivity Without Reload:** Perpindahan antar halaman melalui navbar menggunakan Inertia `<Link>` tanpa full-page reload; filter roster dan tab detail berjalan mulus di client-side.
4. **Update Ergonomics:** Mengubah 1 angka progres di file data game backend langsung tercermin di Dashboard dan Halaman Detail setelah rebuild/hot-reload.
