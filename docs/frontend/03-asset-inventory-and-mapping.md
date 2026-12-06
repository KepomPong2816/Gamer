# Asset Inventory & URL Mapping

Seluruh aset pada dokumen ini telah diverifikasi langsung dari `manifest.json` dan isi direktori di `d:\MyProject\Gamer\`.

> [!IMPORTANT]
> **Aturan Penyajian Aset:**
> Jangan menyalin aset ke `resources/images/` untuk di-bundle oleh Vite, karena total ukuran media mencapai ratusan megabyte (khususnya video `.mp4` 13–53 MB). Sajikan aset langsung dari `public/assets/games/<slug>/` sehingga URL publik selalu konsisten dengan pola `/assets/games/<slug>/...`.

---

## 1. Ringkasan Inventaris Aset Lokal (Terverifikasi)

| Game | Folder Sumber | Total File | Rincian Kategori & Format | Catatan Khusus |
| :--- | :--- | :---: | :--- | :--- |
| **StarSavior** | `d:\MyProject\Gamer\Assets\StarSavior` | **79** | `icons/`: 1 (`.ico`)<br>`images/`: 78 (33 `.avif`, 40 `.webp`, 5 `.png`)<br>`videos/`: 0 | `manifest.json` mencatat video PV menggunakan YouTube iframe (tidak ada file `.mp4` lokal). Tersedia 5 set aset karakter lengkap. |
| **Girls' Frontline 2** | `d:\MyProject\Gamer\Assets\GirlFrontline2` | **200** | `exilium/`: 108 (6 `.mp4`, 99 `.png`, 2 `.jpg`, 1 `.jpeg`)<br>`store/`: 92 (66 `.png`, 26 `.jpg`) | 5 video karakter (`roles-video-*.mp4`, ~49–51 MB/file) + 1 video overview (`pc-all_4fce78a3af.mp4`, ~22 MB). |
| **Arknights: Endfield** | `d:\MyProject\Gamer\Assets\Endfield` | **221** | `icons/`: 6 (1 `.ico`, 5 `.svg`)<br>`images/`: 201 (164 `.png`, 29 `.jpg`, 8 `.webp`)<br>`videos/`: 14 (14 `.mp4`) | Video `.mp4` berukuran 13–53 MB/file (`01.1e0eb1.mp4` s/d `04.7beddb.mp4` + 10 video latar/showcase). Tersedia >20 pasang avatar + full art operator. |
| **War Thunder** | `d:\MyProject\Gamer\Assets\WarThunder` | **213** | `icons/`: 64 (1 `.ico`, 63 `.svg`)<br>`images/`: 146 (69 `.png`, 66 `.jpg`, 11 `.webp`)<br>`videos/`: 3 (`reel-2023.mp4`, `.webm`, `.ogv`) | Video `reel-2023.mp4` (~3.9 MB) sangat ringan dan aman untuk showcase trailer. Termasuk ikon bendera (`icons/flag_en.svg`) dan gambar kendaraan militer. |

---

## 2. Mapping Path Publik per Game

Pola mapping standar:
- `d:\MyProject\Gamer\Assets\StarSavior\...` ➔ `/assets/games/starsavior/...`
- `d:\MyProject\Gamer\Assets\GirlFrontline2\...` ➔ `/assets/games/gf2/...`
- `d:\MyProject\Gamer\Assets\Endfield\...` ➔ `/assets/games/endfield/...`
- `d:\MyProject\Gamer\Assets\WarThunder\...` ➔ `/assets/games/warthunder/...`

### 2.1 StarSavior (`/assets/games/starsavior/...`)

| Kebutuhan UI | File Lokal Terverifikasi | Public URL |
| :--- | :--- | :--- |
| **Favicon / Icon** | `icons/favicon.ico` | `/assets/games/starsavior/icons/favicon.ico` |
| **Logo Utama** | `images/main-logo-en-BoKuiTCl.avif` | `/assets/games/starsavior/images/main-logo-en-BoKuiTCl.avif` |
| **Hero Background (Desktop)** | `images/main-bg-fhd-KIhOYmf8.avif` | `/assets/games/starsavior/images/main-bg-fhd-KIhOYmf8.avif` |
| **Hero Background (Mobile)** | `images/main-bg-mobile-Cv9RXOcP.avif` | `/assets/games/starsavior/images/main-bg-mobile-Cv9RXOcP.avif` |
| **Hero Title Overlay** | `images/hero-main-text-en-DXXOnE6b.avif` | `/assets/games/starsavior/images/hero-main-text-en-DXXOnE6b.avif` |
| **Active Event Banner** | `images/event-019d053e-9585-70cf-b213-98ad6590993a.png` | `/assets/games/starsavior/images/event-019d053e-9585-70cf-b213-98ad6590993a.png` |
| **Journey Chapters** | `images/journey_01-BAXWFnST.avif`, `journey_02-CenNz8zj.avif`, `journey_03-CmaFcfkh.avif`, `journey_04-D1lQPjIt.avif` | `/assets/games/starsavior/images/journey_01-BAXWFnST.avif` (dst.) |
| **Savior #1** (`019a5d31...`) | Thumb: `images/image-019a5d5e-65ab-778d-b393-31ad367d098c.webp`<br>Stand: `images/image-019a5d5e-f845-73d2-a37d-bbb353ab27bb.webp`<br>Back: `images/image-019a5d5e-ebec-75da-b042-5ccb0e549406.webp` | `/assets/games/starsavior/images/image-019a5d5e-...` |
| **Savior #2** (`019a5d5a-522c...`) | Thumb: `images/image-019a5d5e-6083-773a-bb3c-c109cd97f492.webp`<br>Stand: `images/image-019a5d5f-78f3-756b-8e50-32052198a807.webp`<br>Back: `images/image-019a5d5f-6ba1-70ee-8517-488bb9f0e0db.webp` | `/assets/games/starsavior/images/image-019a5d5f-...` |
| **Savior #3** (`019a5d5a-57d4...`) | Thumb: `images/image-019a5d5e-5974-737a-889a-ec04badf92a5.webp`<br>Stand: `images/image-019a5d60-28bb-7521-ab01-6dd3ab3bcfae.webp`<br>Back: `images/image-019a5d60-154a-7758-978c-7ca59369142b.webp` | `/assets/games/starsavior/images/image-019a5d60-...` |
| **Savior #4** (`019a5d5a-5e27...`) | Thumb: `images/image-019a5d5e-5517-734e-a906-8e1f893c59be.webp`<br>Stand: `images/image-019a5d60-a50c-751f-8322-4be459a19e45.webp`<br>Back: `images/image-019a5d60-b619-7698-86a9-776b8ba3a168.webp` | `/assets/games/starsavior/images/image-019a5d60-...` |
| **Savior #5** (`019a5d5a-638c...`) | Thumb: `images/image-019a5d5e-5022-72ff-ae4e-fda4032a9584.webp`<br>Stand: `images/image-019a5d61-4160-71b6-8411-14cbd9330e0b.webp`<br>Back: `images/image-019a5d61-3482-7139-a577-0b7369cf5a50.webp` | `/assets/games/starsavior/images/image-019a5d61-...` |

### 2.2 Girls' Frontline 2: Exilium (`/assets/games/gf2/...`)

| Kebutuhan UI | File Lokal Terverifikasi | Public URL |
| :--- | :--- | :--- |
| **Icon / Logo** | `exilium/images/logo-200.png` & `exilium/images/GF2EXILIUM_c97e91ecec.png` | `/assets/games/gf2/exilium/images/logo-200.png` |
| **Hero Banner / Poster** | `exilium/images/loading-bg_f4ad41e9c5.jpg` & `exilium/images/bg_ab4d61ac33.png` | `/assets/games/gf2/exilium/images/loading-bg_f4ad41e9c5.jpg` |
| **Hero Overview Video** | `exilium/videos/pc-all_4fce78a3af.mp4` | `/assets/games/gf2/exilium/videos/pc-all_4fce78a3af.mp4` |
| **T-Doll: Faelynn** | Head: `exilium/images/head-Faelynn_37f8802e09.png`<br>Ilus: `exilium/images/ilus-Faelynn_af5b1e9b65.png`<br>Video: `exilium/videos/roles-video-Faelynn_d4f9660d30.mp4` | `/assets/games/gf2/exilium/images/head-Faelynn_37f8802e09.png` |
| **T-Doll: Koleda** | Head: `exilium/images/head-Koleda_a0ed740c0d.png`<br>Ilus: `exilium/images/ilus-Koleda_5295183740.png`<br>Video: `exilium/videos/roles-video-Koleda_b5bf6be8fe.mp4` | `/assets/games/gf2/exilium/images/head-Koleda_a0ed740c0d.png` |
| **T-Doll: Mityl** | Head: `exilium/images/head-Mityl_dca84bd6c7.png`<br>Ilus: `exilium/images/ilus-Mityl_a6a757bbd2.png`<br>Video: `exilium/videos/roles-video-Mityl_d117cc036c.mp4` | `/assets/games/gf2/exilium/images/head-Mityl_dca84bd6c7.png` |
| **T-Doll: Soppo** | Head: `exilium/images/head-Soppo_e6c112651f.png`<br>Ilus: `exilium/images/ilus-Soppo_02e8d4afdc.png`<br>Video: `exilium/videos/roles-video-Soppo_aec76c4647.mp4` | `/assets/games/gf2/exilium/images/head-Soppo_e6c112651f.png` |
| **T-Doll: Welrod** | Head: `exilium/images/head-Welrod_39b4f9bedd.png`<br>Ilus: `exilium/images/ilus-Welrod_d37b20627f.png`<br>Video: `exilium/videos/roles-video-Welrod_d24d962aea.mp4` | `/assets/games/gf2/exilium/images/head-Welrod_39b4f9bedd.png` |
| **Gallery Tambahan** | `store/images/*.png` & `*.jpg` (92 file promo/showcase) | `/assets/games/gf2/store/images/...` |

### 2.3 Arknights: Endfield (`/assets/games/endfield/...`)

| Kebutuhan UI | File Lokal Terverifikasi | Public URL |
| :--- | :--- | :--- |
| **Favicon / SVG Title** | `icons/favicon.ico` & `icons/title.1457e7b3acf74f0a6213.svg` | `/assets/games/endfield/icons/title.1457e7b3acf74f0a6213.svg` |
| **Logo & Brand Banner** | `images/logo.fc8e2a3c.png`, `images/title.58bb3924.png`, `images/endfield.bcc6fe39.png` | `/assets/games/endfield/images/logo.fc8e2a3c.png` |
| **Hero Background** | `images/content.ec029983.jpg` & `images/02Bg.21971ce1.jpg` | `/assets/games/endfield/images/content.ec029983.jpg` |
| **Showcase Videos** | `videos/01.1e0eb1.mp4`, `02.9ab299.mp4`, `03.422a72.mp4`, `04.7beddb.mp4` | `/assets/games/endfield/videos/01.1e0eb1.mp4` |
| **Operator: Perlica** | Avatar: `images/perlica.871dcf57.png` \| Art: `images/perlica.6710bc97.png` | `/assets/games/endfield/images/perlica.871dcf57.png` |
| **Operator: Chen** | Avatar: `images/chen.5c7b5e46.png` \| Art: `images/chen.2a091fd4.png` | `/assets/games/endfield/images/chen.5c7b5e46.png` |
| **Operator: Ember** | Avatar: `images/ember.235ca9f1.png` \| Art: `images/ember.9364370e.png` | `/assets/games/endfield/images/ember.235ca9f1.png` |
| **Operator: Laevatain** | Avatar: `images/laevatain.20075757.png` \| Art: `images/laevatain.d0ca2837.png` | `/assets/games/endfield/images/laevatain.20075757.png` |
| **Operator: Wulfgard** | Avatar: `images/wulfgard.b9d580b2.png` \| Art: `images/wulfgard.53a6686b.png` | `/assets/games/endfield/images/wulfgard.b9d580b2.png` |
| **Operator: Avywenna** | Avatar: `images/avywenna.36c72367.png` \| Art: `images/avywenna.3346feee.png` | `/assets/games/endfield/images/avywenna.36c72367.png` |
| **Operator: Gilberta** | Avatar: `images/gilberta.07ff3560.png` \| Art: `images/gilberta.92aa17d4.png` | `/assets/games/endfield/images/gilberta.07ff3560.png` |
| **Operator: Yvonne** | Avatar: `images/yvonne.c93412e1.png` \| Art: `images/yvonne.a74396e6.png` | `/assets/games/endfield/images/yvonne.c93412e1.png` |
| **Operator: Akekuri** | Avatar: `images/akekuri.3df4a3dc.png` \| Art: `images/akekuri.751608ae.png` | `/assets/games/endfield/images/akekuri.3df4a3dc.png` |

*(Operator lain yang juga tersedia di `Endfield/images/`: `alesh`, `antal`, `arclight`, `ardelia`, `camille`, `catcher`, `dapan`, `estella`, `fluorite`, `lastrite`, `lifeng`, `pogranichnik`, `rossi`, `snowshine`, `tangtang`, `xaihi`.)*

### 2.4 War Thunder (`/assets/games/warthunder/...`)

| Kebutuhan UI | File Lokal Terverifikasi | Public URL |
| :--- | :--- | :--- |
| **Favicon & Flag** | `icons/favicon.ico`, `images/favicon-32x32.png`, & `icons/flag_en.svg` | `/assets/games/warthunder/icons/flag_en.svg` |
| **Hero Banner / Poster** | `images/opengraph-wt.jpg` & `images/poster.jpg` | `/assets/games/warthunder/images/opengraph-wt.jpg` |
| **Trailer Video** | `videos/reel-2023.mp4` (dan fallback `.webm`) | `/assets/games/warthunder/videos/reel-2023.mp4` |
| **Aviation: F-35A** | `images/F_35A_7_Anons_0897409c5fc2fa31ebc6c641f5556cf5_519x293_70327518193b63a33d2b3947fc9f4c17.jpg` | `/assets/games/warthunder/images/F_35A_7_Anons_0897409c5fc2fa31ebc6c641f5556cf5_519x293_70327518193b63a33d2b3947fc9f4c17.jpg` |
| **Aviation: Mirage 2000** | `images/378x213_anons_mirage_2000_9ead_uae_942ca63b706302d5e2ac865161cba725_519x293_6040012657e2b11fbc99b80bf612e69f.jpg` | `/assets/games/warthunder/images/378x213_anons_mirage_2000_9ead_uae_942ca63b706302d5e2ac865161cba725_519x293_6040012657e2b11fbc99b80bf612e69f.jpg` |
| **Ground: T-34 (1941)** | `images/378_t_34_1941_1ba6f07f4f1d1873eeeaa25aab29f5b5_519x293_c21c3c069ed444ef726c04f7d3781176.jpg` | `/assets/games/warthunder/images/378_t_34_1941_1ba6f07f4f1d1873eeeaa25aab29f5b5_519x293_c21c3c069ed444ef726c04f7d3781176.jpg` |
| **Ground: Panther G2** | `images/880x300_spinner_germ_panzerjager_panther_g2_9d5105f06672ffa57effb3db15dafaff.jpg` | `/assets/games/warthunder/images/880x300_spinner_germ_panzerjager_panther_g2_9d5105f06672ffa57effb3db15dafaff.jpg` |
| **Naval: Submarine** | `images/sub_2_Anons_573eeb1ae2a230bf9646f5c82bbe7559_519x293_f878dd6b0fd9059af75825303fb8c879.jpg` | `/assets/games/warthunder/images/sub_2_Anons_573eeb1ae2a230bf9646f5c82bbe7559_519x293_f878dd6b0fd9059af75825303fb8c879.jpg` |

---

## 3. Panduan Optimasi Rendering di Browser

1. **Responsive `<picture>` untuk StarSavior:** StarSavior memiliki varian gambar `pcback_image` / `pcstand_image` serta `mobileback_image` / `mobilestand_image`. Gunakan `<picture>` dengan `<source media="(max-width: 767px)" ...>` agar perangkat mobile memuat gambar berukuran optimal.
2. **Dukungan `.avif`:** Browser modern (Chrome/Edge/Firefox/Safari terkini) sudah mendukung `.avif`. Sertakan `alt` dan background gradient fallback jika browser lawas gagal merender.
3. **Kurasi Sebelum Deploy Produksi:** Folder lokal mentah berisi total 713 file (termasuk video 50 MB-an). Saat deploy ke server/cloud, cukup salin **aset yang benar-benar direferensikan** oleh data hardcoded (misal ~40–60 file pilihan) agar ukuran deployment tetap ramping.
