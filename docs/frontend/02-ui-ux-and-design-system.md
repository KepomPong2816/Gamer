# UI/UX & Design System — Gamer Progress Tracker

Dokumen ini menetapkan standar visual, tata letak (*wireframe*), token tema per game, dan panduan pengalaman pengguna (UX) agar aplikasi terasa seperti *command center* pribadi seorang gamer.

---

## 1. Arah Desain Visual: *Dark Tactical Showcase*

- **Base Canvas:** Dark obsidian/slate (`#090D16` / `bg-slate-950`) agar karya seni karakter, screenshot, dan video trailer tampil menonjol dengan kontras tinggi.
- **Surface Hierarchy:**
  - Background utama: `bg-slate-950` (`#020617`)
  - Card & Panel: `bg-slate-900/80` dengan border tipis `border-white/10` dan efek `backdrop-blur-md`
  - Interactive Hover Surface: `hover:border-white/25 hover:bg-slate-900`
- **Tipografi:**
  - *Display / Headings:* Font sans-serif modern tegas (`Inter` / `Space Grotesk` via CSS) dengan `tracking-tight`.
  - *Numeric Stats / BR / Level:* Wajib gunakan `tabular-nums` (atau monospace untuk kode/rank seperti `BR 12.7`, `Lv. 56`, `64%`) agar angka rata rapi saat disejajarkan.

---

## 2. Token Tema Dinamis per Game

Setiap game memiliki aksen warna khas yang diambil dari properti `summary.theme`:

| Game | Slug | Primary Accent | Secondary Accent | Nuansa Visual |
| :--- | :--- | :--- | :--- | :--- |
| **StarSavior** | `starsavior` | Astral Cyan (`#38BDF8`) | Starlight Gold (`#FACC15`) | Futuristik astral, bercahaya lembut, elegan |
| **GF2: Exilium** | `gf2` | Tactical Amber (`#F59E0B`) | Gunmetal Slate (`#94A3B8`) | Militer taktis modern, UI grid presisi |
| **Arknights: Endfield** | `endfield` | Industrial Yellow (`#EAB308`) | Talos Slate (`#E2E8F0`) | Industri sci-fi, garis diagonal/teknis |
| **War Thunder** | `warthunder` | Steel Crimson (`#EF4444`) | Olive Gold (`#D97706`) | Hanggar militer realistis, badge metalik |

---

## 3. Wireframe Layout

### 3.1 Global Shell & Game Switcher
```text
+-----------------------------------------------------------------------------------+
| [Logo] GAMER.LOG       [Dashboard] [StarSavior] [GF2] [Endfield] [War Thunder]    |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|                                 <Page Content />                                  |
|                                                                                   |
+-----------------------------------------------------------------------------------+
| Hardcoded Progress Showcase • Last Updated: 2026-12-07                            |
+-----------------------------------------------------------------------------------+
```
*Catatan Responsif:* Pada layar mobile (`< 768px`), bar Game Switcher berubah menjadi horizontal scrollable pill bar di bawah header agar semua 4 game tetap dapat diakses dengan 1 ketukan tanpa membuka menu tersembunyi.

### 3.2 Dashboard Overview (`/`)
```text
+-----------------------------------------------------------------------------------+
| HERO BANNER: "Active Gaming Command Center" — 4 Active Titles • Avg 71% Progress  |
+-----------------------------------------------------------------------------------+
| [ Active Games: 4 ]   [ Avg Progress: 71% ]   [ Milestones: 14 ]  [ Units: 22 ]   |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  +-------------------------------------+   +------------------------------------+ |
|  | [StarSavior Hero BG + Overlay]      |   | [GF2 Exilium Hero BG + Overlay]    | |
|  | Logo • "Story Catch-Up" badge       |   | Logo • "Active Main" badge         | |
|  | Savior Rank 42          [64%]       |   | Commander Lv. 56       [78%]       | |
|  | [=========>------]                  |   | [============>---]                 | |
|  | Objective: Arcana Trial & Ch.04     |   | Objective: Neural Helix Stage 6    | |
|  +-------------------------------------+   +------------------------------------+ |
|                                                                                   |
|  +-------------------------------------+   +------------------------------------+ |
|  | [Arknights: Endfield Hero BG]       |   | [War Thunder Hero BG]              | |
|  | Logo • "Daily Farming" badge        |   | Logo • "Seasonal Grind" badge      | |
|  | Endministrator Lv.45    [72%]       |   | Marshal Lv. 74         [70%]       | |
|  | [===========>----]                  |   | [===========>----]                 | |
|  | Objective: AIC Grid Tier 4          |   | Objective: Top Tier Aviation Spaded| |
|  +-------------------------------------+   +------------------------------------+ |
|                                                                                   |
+-----------------------------------------------------------------------------------+
| RECENT PROGRESS TIMELINE                                                          |
| • [2026-12-06] [War Thunder] F-35A Spaded Milestone — Modifikasi top-tier selesai |
| • [2026-12-05] [GF2] Faelynn Neural Helix 6/6 — Full keys unlocked                |
+-----------------------------------------------------------------------------------+
```

### 3.3 Halaman Detail Game (`/games/{slug}`)
```text
+-----------------------------------------------------------------------------------+
| HERO HEADER (aspect-[21/9] min-h-[280px])                                         |
| Background: heroImageUrl + gradient overlay                                       |
| [Game Logo]  Game Name  [Status Badge]                   [▶ Play Showcase Video]* |
| Account Rank • Hours Played • Last Played • Overall Progress Bar [78%]            |
+-----------------------------------------------------------------------------------+
| TABS:  [ Overview & Domain Stats ]   [ Roster / Lineup ]   [ Milestones ] [ Media]|
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  * Jika tab = Roster / Lineup:                                                    |
|  [Search Input]  [Filter Pills: All | Class/Role | Status]                        |
|  +--------------+  +--------------+  +--------------+  +--------------+           |
|  | Avatar/Image |  | Avatar/Image |  | Avatar/Image |  | Avatar/Image |           |
|  | Name & Role  |  | Name & Role  |  | Name & Role  |  | Name & Role  |           |
|  | Lv / BR / V2 |  | Lv / BR / V2 |  | Lv / BR / V2 |  | Lv / BR / V2 |           |
|  | [Inspect]    |  | [Inspect]    |  | [Inspect]    |  | [Inspect]    |           |
|  +--------------+  +--------------+  +--------------+  +--------------+           |
|                                                                                   |
+-----------------------------------------------------------------------------------+
```
*(\*Tombol Play Showcase Video tampil jika `heroVideoUrl` tersedia pada game tersebut; untuk StarSavior yang tidak punya video lokal, tombol tersebut tidak muncul atau diarahkan ke link PV opsional).*

---

## 4. Standar UX Media & Aksesibilitas

1. **Poster-First Video Pattern:** Tidak ada video `.mp4` yang auto-play saat membuka halaman. Video hanya diputar di dalam `MediaModal` saat pengguna mengklik tombol **Play** pada hero atau kartu karakter (seperti video karakter `roles-video-Faelynn_*.mp4` di GF2).
2. **Image Fallback:** Setiap komponen `<img>` atau `<MediaImage>` harus memiliki `onError` fallback ke background netral berikon game agar jika ada satu path yang gagal dimuat saat pengembangan, layout kartu tidak pecah.
3. **Reduced Motion:** Animasi transisi bar dan hover card menghormati `@media (prefers-reduced-motion: reduce)`.
4. **Kontras & Fokus Keyboard:** Semua tombol tab, modal close (`Esc`), dan link navigasi memiliki `focus-visible:ring-2` sesuai warna aksen game aktif.
