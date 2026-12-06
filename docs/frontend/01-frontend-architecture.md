# Frontend Architecture (Inertia + React + TypeScript + Tailwind CSS)

Dokumen ini menjelaskan arsitektur frontend untuk **Gamer Progress Tracker**. Stack ini dibangun menggunakan bawaan resmi **Laravel Go (`0.x` / `v0.1.1`)** dan berkomunikasi murni melalui **Inertia Props** sesuai [04-data-contract.md](../pm/04-data-contract.md).

---

## 1. Tech Stack & Tooling

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Bridge / Routing SPA** | **Inertia.js** | Menghilangkan kebutuhan client-side router & manual fetch API; handler backend langsung merender komponen React di `resources/js/pages/`. |
| **UI Library** | **React + TypeScript** | Strict typing menggunakan kontrak di `resources/js/types/game.ts`. |
| **Styling** | **Tailwind CSS** | Utility-first styling dengan token warna dinamis per game. |
| **Bundler & Linter** | **Vite Plus** | Dijalankan otomatis melalui `laravel dev`, atau `npm run build` / `npm run check`. |

> [!NOTE]
> Frontend **tidak** mengonsumsi `/api/games` secara default karena seluruh data dikirim langsung sebagai **Inertia Props**. Endpoint `/api/*` hanya bersifat opsional untuk debugging atau integrasi eksternal.

---

## 2. Struktur Direktori `resources/js/`

```text
resources/
├── css/
│   └── app.css                               # Tailwind entry + custom utility classes (scrollbar, glassmorphism)
├── views/
│   └── app.html                              # Root HTML view Inertia (dikonfigurasi di backend)
└── js/
    ├── app.tsx                               # Entry point Inertia (createInertiaApp)
    ├── types/
    │   └── game.ts                           # Salinan persis interface dari pm/04-data-contract.md
    ├── mocks/
    │   └── gamesMock.ts                      # Fixture mock untuk development UI paralel sebelum BE siap
    ├── layouts/
    │   └── AppLayout.tsx                     # Shell persisten: Top Navbar, Game Switcher, Footer
    ├── pages/
    │   ├── Dashboard.tsx                     # Halaman "/" (Overview + 4 Game Cards + Activity Timeline)
    │   ├── Error.tsx                         # Halaman 404 / 500 dari Inertia error handler
    │   └── Games/
    │       └── Show.tsx                      # Halaman "/games/{slug}" (Hero, Tabs, Switcher modul game)
    └── components/
        ├── common/
        │   ├── KpiCard.tsx                   # Kartu metrik KPI ringkas
        │   ├── ProgressBar.tsx               # Progress bar dengan animasi halus & label persentase
        │   ├── MilestoneList.tsx             # Daftar milestone dengan filter All/Completed/Pending
        │   ├── MediaGallery.tsx              # Grid galeri gambar/video dengan lazy loading
        │   └── MediaModal.tsx                # Lightbox gambar & player video on-demand (preload="none")
        └── games/
            ├── starsavior/
            │   └── StarSaviorView.tsx        # Journey chapters, 5 Savior cards, Event banner
            ├── gf2/
            │   └── Gf2View.tsx               # Squad T-Doll cards, Neural Helix badge, modal role video
            ├── endfield/
            │   └── EndfieldView.tsx          # AIC Factory metrics, Operator grid + filter kelas/elemen
            └── warthunder/
                └── WarThunderView.tsx        # Nation & Branch progress bars, Vehicle BR lineup cards
```

---

## 3. Pola Implementasi Utama

### 3.1 Membaca Shared Props & Head Metadata
Setiap halaman menerima `appName`, `lastUpdated`, dan `navGames` dari `share` di `bootstrap/app.go` (`usePage<SharedProps>()`), dan wajib mengatur `<Head>` dari `@inertiajs/react` agar judul tab browser dan favicon menyesuaikan game yang sedang dibuka.

```tsx
import { Head, Link, usePage } from '@inertiajs/react';
import type { SharedProps } from '../types/game'; // Pastikan alias @/ di tsconfig.json sebelum memakai @/types/game

// Di dalam AppLayout.tsx
const { props } = usePage<SharedProps>();
// props.appName, props.lastUpdated, props.navGames tersedia di semua halaman
```

*(Catatan: Periksa `tsconfig.json` dan `vite.config.ts` hasil scaffold `laravel new --go` sebelum menggunakan path alias `@/`; jika alias belum dikonfigurasi, gunakan relative import seperti `../types/game` agar tidak perlu menyentuh file konfigurasi di luar batas ownership Frontend.)*

### 3.2 Navigasi & Prefetching Instan
Gunakan komponen `<Link>` dari Inertia dengan atribut `prefetch` pada kartu game di Dashboard dan Game Switcher di Navbar:

```tsx
<Link href={`/games/${game.slug}`} prefetch className="...">
  {/* Card content */}
</Link>
```

Saat pengguna mengarahkan kursor ke kartu game, Inertia otomatis melakukan *prefetch* JSON props di latar belakang sehingga perpindahan ke `/games/{slug}` terasa instan.

### 3.3 Client-Side Filtering & Tabbing (Tanpa Round-Trip Server)
Karena seluruh data game bersifat hardcoded dan dikirim sekaligus dalam `GameDetail`, fitur berikut **wajib diproses murni di React state (`useMemo` / `useState`)**:
- Pergantian Tab di `Games/Show.tsx` (`Overview`, `Roster / Lineup`, `Milestones`, `Media Gallery`).
- Filter/pencarian Unit di Endfield, GF2, StarSavior, atau filter Branch/Nation di War Thunder.
- Filter Milestone (`Semua`, `Selesai`, `Sedang Dikerjakan`).

### 3.4 Discriminated Union Dispatching di `Games/Show.tsx`
Komponen `Games/Show.tsx` merender bagian umum (Hero Header, Progress Overview, Milestones, Gallery) lalu mendelegasikan blok spesifik game berdasarkan `game.details.kind`:

```tsx
switch (game.details.kind) {
    case 'starsavior':
        return <StarSaviorView data={game.details} />;
    case 'gf2':
        return <Gf2View data={game.details} onPlayVideo={setActiveVideo} />;
    case 'endfield':
        return <EndfieldView data={game.details} />;
    case 'warthunder':
        return <WarThunderView data={game.details} />;
}
```

TypeScript otomatis menjamin exhaustiveness check jika suatu saat ada game baru yang ditambahkan.

---

## 4. Aturan Performa & Keamanan Aset

1. **Jangan pernah import aset dari `d:\MyProject\Gamer\{Game}` ke dalam `resources/js/`:** Total aset mencapai ratusan megabyte. Seluruh media diload melalui URL `/assets/games/...` yang disajikan langsung dari direktori `public/`.
2. **Gunakan `loading="lazy"` dan `decoding="async"`** pada seluruh elemen `<img>` di luar fold awal (seperti kartu galeri, thumbnail unit di bawah hero, dan `store/images/` di GF2).
3. **Video hanya dimuat saat user berinteraksi:** Elemen `<video>` harus menggunakan `preload="none"` dan `poster={posterUrl}`, serta idealnya hanya di-mount ketika modal diputar atau pengguna menekan tombol *"Play Showcase"*.
