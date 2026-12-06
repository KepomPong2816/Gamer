# Frontend Tasks, Mock Workflow & QA Checklist

Dokumen kerja harian untuk **Frontend Engineer** beserta standar verifikasi sebelum integrasi akhir.

> [!IMPORTANT]
> **Sequential Gate & File Ownership Boundary (Multi-Chat):**
> - Mulai pengerjaan setelah **Chat Backend** menyelesaikan Sprint 0 (`BE-01..BE-03`) dan direktori `d:\MyProject\Gamer\gamer-progress` tersedia.
> - Chat Frontend **hanya** mengelola file di `resources/js/` dan `resources/css/`. **Jangan** memodifikasi file `.go`, `bootstrap/`, `routes/`, `handlers/`, `data/`, atau `tests/` Go.

---

## 1. Workflow Pengembangan Independen (Mock-First)

Agar Frontend tidak menunggu Backend selesai, buat file `resources/js/mocks/gamesMock.ts` yang mengekspor data dummy sesuai tipe `DashboardPageProps` dan `GameShowPageProps` dari `resources/js/types/game.ts`.
- Selama UI dibangun, halaman `Dashboard.tsx` dan `Games/Show.tsx` dapat menggunakan `props ?? mockData` sebagai fallback sementara.
- Sebelum Sprint 3 selesai, hapus fallback mock agar 100% data bersumber murni dari Inertia props Backend.

---

## 2. Daftar Task Frontend (`FE-01` s/d `FE-15`)

| ID | Task | Dependensi | Prioritas | Output / Deliverable |
| :--- | :--- | :--- | :---: | :--- |
| **FE-01** | Salin & kunci tipe TypeScript dari `04-data-contract.md` | `04-data-contract.md` | P0 | `resources/js/types/game.ts` |
| **FE-02** | Buat `gamesMock.ts` dengan path aset nyata `/assets/games/...` | `FE-01`, `03-asset-inventory` | P0 | `resources/js/mocks/gamesMock.ts` |
| **FE-03** | Konfigurasi font, base dark styling, dan utility classes di `app.css` | — | P0 | `resources/css/app.css` |
| **FE-04** | Bangun `AppLayout.tsx` (Sticky Top Navbar, Game Switcher, Mobile Pill Bar, Footer) | `FE-01` | P0 | `resources/js/layouts/AppLayout.tsx` |
| **FE-05** | Bangun komponen umum: `KpiCard`, `ProgressBar`, `MilestoneList` | `FE-01` | P0 | `resources/js/components/common/*` |
| **FE-06** | Bangun `MediaGallery` & `MediaModal` (Lightbox + Video Player `preload="none"`) | `FE-01` | P1 | `resources/js/components/common/Media*.tsx` |
| **FE-07** | Implementasi halaman `Dashboard.tsx` (KPI Strip, 4 Game Cards + `<Link prefetch>`, Timeline) | `FE-04`, `FE-05` | P0 | `resources/js/pages/Dashboard.tsx` |
| **FE-08** | Implementasi kerangka `Games/Show.tsx` (Hero, Dynamic `<Head>`, Tab Navigation, Switcher) | `FE-04`, `FE-05`, `FE-06` | P0 | `resources/js/pages/Games/Show.tsx` |
| **FE-09** | Implementasi `StarSaviorView.tsx` (Journey Chapters, 5 Savior Cards, Event Banner) | `FE-08` | P1 | `resources/js/components/games/starsavior/*` |
| **FE-10** | Implementasi `Gf2View.tsx` (Commander Stats, 5 T-Doll Cards + Trigger Role Video Modal) | `FE-08`, `FE-06` | P1 | `resources/js/components/games/gf2/*` |
| **FE-11** | Implementasi `EndfieldView.tsx` (AIC Factory Metrics, Operator Grid + Search & Filter) | `FE-08` | P1 | `resources/js/components/games/endfield/*` |
| **FE-12** | Implementasi `WarThunderView.tsx` (Nation/Branch Progress Bars + Vehicle BR Lineup) | `FE-08` | P1 | `resources/js/components/games/warthunder/*` |
| **FE-13** | Implementasi halaman `Error.tsx` menerima prop `error: { status: number; message: string }` + Tombol ke `/` | `FE-04` | P1 | `resources/js/pages/Error.tsx` |
| **FE-14** | Hapus `gamesMock.ts` fallback dan lakukan integrasi penuh dengan Laravel Backend | `BE siap` | P0 | Clean Inertia props binding |
| **FE-15** | Audit responsivitas, `npm run check`, `npm run build`, dan pemeriksaan asset 404 | `FE-14` | P0 | Sign-off QA Frontend |

---

## 3. Checklist QA Frontend (Wajib Lolos Sebelum Merge)

### A. Static Analysis & Build
- [ ] `npm run check` (formatting, lint, TypeScript typecheck) selesai dengan exit code `0`.
- [ ] `npm run build` berhasil menghasilkan bundle produksi di `public/build/` tanpa warning unresolved asset.

### B. Integrasi Inertia & Navigasi
- [ ] Klik kartu game di `/` memicu transisi Inertia tanpa full-page reload.
- [ ] Mengakses `/games/unknown-game` merender halaman `Error.tsx` dengan pesan yang jelas dan link kembali ke `/`.
- [ ] `<Head>` memperbarui `<title>` browser sesuai nama game aktif (misal `StarSavior — Gamer Progress`).

### C. Asset & Media Performance
- [ ] Cek Network tab DevTools pada seluruh 5 rute (`/`, `/games/starsavior`, `/games/gf2`, `/games/endfield`, `/games/warthunder`): **0 request gambar/video yang mengembalikan `404`**.
- [ ] Pada initial load `/games/gf2` dan `/games/endfield`, **tidak ada file `.mp4` besar (14–53 MB) yang langsung ter-download** sebelum pengguna membuka modal/klik play.
- [ ] Gambar galeri memiliki atribut `loading="lazy"` dan `alt` yang deskriptif.

### D. Responsivitas & Aksesibilitas
- [ ] Tampilan teruji di `375px` (Mobile), `768px` (Tablet), dan `1440px` (Desktop) tanpa horizontal overflow.
- [ ] Modal gambar/video dapat ditutup dengan tombol `Esc` maupun klik di luar overlay.
