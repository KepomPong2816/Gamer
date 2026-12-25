# Gamer Progress Tracker — Project Documentation Hub

Dokumentasi resmi perencanaan, arsitektur, desain antarmuka, kontrak data, serta panduan implementasi untuk aplikasi **Gamer Progress Tracker** — sebuah web showcase pribadi tanpa database (*hardcoded data*) untuk menampilkan progres 4 game utama:

1. **StarSavior** (`starsavior`)
2. **Girls' Frontline 2: Exilium** (`gf2`)
3. **Arknights: Endfield** (`endfield`)
4. **War Thunder** (`warthunder`)

> [!IMPORTANT]
> **Prinsip Utama Proyek:**
> - **Zero Database:** Tidak menggunakan PostgreSQL, MySQL, SQLite, maupun migration/seeder. Seluruh data progres game di-hardcode secara terstruktur di sisi backend agar mudah diperbarui melalui kode dan langsung dikompilasi/disajikan dengan latensi minimal.
> - **Backend Terpilih — Laravel Go (`0.x` / `v0.1.1`) [ADR-001 Accepted]:** Menggunakan **Laravel Go (`0.x`)** untuk backend dan **Inertia + React + TypeScript + Tailwind CSS + Vite Plus** untuk frontend, dengan eksekusi multi-chat terpisah (PM, Backend, Frontend) melalui **Data Contract** yang sama.

---

## Struktur Folder Dokumentasi

```text
docs/
├── README.md                                  # Hub navigasi utama dokumentasi
├── pm/                                        # Dokumen Project Manager & Kontrak Lintas Tim
│   ├── 01-prd.md                              # Product Requirements Document (Fitur, Scope, Acceptance Criteria)
│   ├── 02-architecture-and-framework-adr.md   # ADR-001: Accepted — Laravel Go (0.x / v0.1.1)
│   ├── 03-roadmap-and-tasks.md                # Timeline Sprint, RACI, Parallel Execution, & Risk Register
│   ├── 04-data-contract.md                    # Single Source of Truth: Routes, Props Schema, & Sample JSON
│   ├── 05-multi-chat-handoff.md               # Aturan 3 Chat Terpisah, Ownership Matrix, & Prompt Kickoff
│   └── 06-steam-integration-spec.md           # CR-001: Spesifikasi Hybrid Steam Web API & Screenshots
├── frontend/                                  # Dokumen Role Frontend (Inertia + React + TS + Tailwind)
│   ├── 01-frontend-architecture.md            # Struktur Folder, Routing Inertia, & Pola Komponen
│   ├── 02-ui-ux-and-design-system.md          # Design System, Tema per Game, Wireframe, & UX Media
│   ├── 03-asset-inventory-and-mapping.md      # Inventaris Aset Lokal, URL Mapping, & Optimasi Media
│   └── 04-frontend-tasks-and-qa.md            # Breakdown Task FE, Mock Workflow, & Checklist QA
└── backend/                                   # Dokumen Role Backend (No-DB Laravel Go)
    ├── 01-backend-architecture-no-db.md       # Arsitektur Zero-DB, Lifecycle, & Asset Mounting Strategy
    ├── 02-laravel-rust-blueprint.md           # [ARCHIVED] Blueprint Laravel Rust (Tidak Dipilih)
    ├── 03-laravel-go-blueprint.md             # Blueprint Implementasi Lengkap untuk Laravel Go (0.x)
    └── 04-backend-tasks-and-qa.md             # Breakdown Task BE, Panduan Update Data, & Checklist QA
```

---

## Peta Baca Berdasarkan Role

### 1. Project Manager / Owner
Mulai dari sini untuk memahami cakupan produk, keputusan teknis, jadwal pengerjaan, dan cara mengelola tim Frontend/Backend secara paralel:
- [Product Requirements Document (PRD)](pm/01-prd.md)
- [Architecture & Framework ADR (Accepted: Laravel Go)](pm/02-architecture-and-framework-adr.md)
- [Delivery Roadmap, RACI & Risk Register](pm/03-roadmap-and-tasks.md)
- [Data Contract (Single Source of Truth)](pm/04-data-contract.md)
- [Multi-Chat Handoff & Prompt Kickoff](pm/05-multi-chat-handoff.md)
- [Steam Web API Integration Spec (CR-001)](pm/06-steam-integration-spec.md)

### 2. Frontend Engineer
Fokus pada pembangunan UI responsif berbasis **Inertia + React + TypeScript + Tailwind CSS** menggunakan aset lokal yang sudah dikurasi:
- [Data Contract (Wajib dibaca pertama)](pm/04-data-contract.md)
- [Frontend Architecture](frontend/01-frontend-architecture.md)
- [UI/UX & Design System](frontend/02-ui-ux-and-design-system.md)
- [Asset Inventory & Mapping](frontend/03-asset-inventory-and-mapping.md)
- [Frontend Tasks & QA Checklist](frontend/04-frontend-tasks-and-qa.md)

### 3. Backend Engineer (Laravel Go `0.x`)
Fokus pada konfigurasi **Zero-DB Laravel Go** (menonaktifkan kebutuhan database/session DB bawaan), penyusunan struktur data hardcoded per game, penyajian rute Inertia & API opsional, serta mounting aset statis:
- [Data Contract (Wajib dibaca pertama)](pm/04-data-contract.md)
- [Backend Architecture (Zero-DB)](backend/01-backend-architecture-no-db.md)
- [Laravel Go Blueprint (`0.x v0.1.1`)](backend/03-laravel-go-blueprint.md)
- [Backend Tasks, Data Maintenance & QA Checklist](backend/04-backend-tasks-and-qa.md)
- *[Archived] Laravel Rust Blueprint (`0.x v0.1.5`)*: [02-laravel-rust-blueprint.md](backend/02-laravel-rust-blueprint.md)

---

## Ringkasan Game & Aset Terverifikasi

| Game | Slug | Jumlah Aset Lokal (`manifest.json`) | Sumber Folder Aset | Public URL Base |
| :--- | :--- | :--- | :--- | :--- |
| **StarSavior** | `starsavior` | 79 file (78 gambar `.avif`/`.webp`/`.png`, 1 `.ico`, 0 video lokal) | `d:\MyProject\Gamer\Assets\StarSavior` | `/assets/games/starsavior` |
| **Girls' Frontline 2: Exilium** | `gf2` | 200 file (`exilium/`: 102 gambar + 6 `.mp4`; `store/`: 92 gambar) | `d:\MyProject\Gamer\Assets\GirlFrontline2` | `/assets/games/gf2` |
| **Arknights: Endfield** | `endfield` | 221 file (201 gambar, 14 `.mp4`, 6 ikon `.ico`/`.svg`) | `d:\MyProject\Gamer\Assets\Endfield` | `/assets/games/endfield` |
| **War Thunder** | `warthunder` | 213 file (146 gambar, 3 video `.mp4`/`.webm`/`.ogv`, 64 ikon) | `d:\MyProject\Gamer\Assets\WarThunder` | `/assets/games/warthunder` |
