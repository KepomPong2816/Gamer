# Data Contract — Single Source of Truth (Backend ↔ Frontend)

Dokumen ini adalah kontrak mengikat antara **Backend (Laravel Go `0.x` / `v0.1.1`)** dan **Frontend (Inertia + React + TypeScript)**. Seluruh nama rute, nama komponen Inertia, dan struktur JSON wajib mengikuti spesifikasi di bawah ini menggunakan format penamaan **`camelCase`**.

*(Revisi v1.1 — `CR-001`: Menambahkan field opsional Steam Web API secara backward-compatible; lihat spesifikasi teknis lengkap di [06-steam-integration-spec.md](06-steam-integration-spec.md).)*

---

## 1. Peta Routing & Halaman Inertia

### 1.1 Web Routes (`web` middleware group)

| Method | URI | Nama Halaman Inertia (`resources/js/pages/...`) | Deskripsi | Error Handling |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | `"Dashboard"` (`Dashboard.tsx`) | Halaman utama menampilkan ringkasan agregat, 5 kartu game, dan timeline aktivitas terbaru. | `500` -> `"Error"` |
| `GET` | `/games/{slug}` | `"Games/Show"` (`Games/Show.tsx`) | Halaman detail progres untuk salah satu dari 5 game valid (`starsavior`, `gf2`, `endfield`, `warthunder`, `strinova`). | Slug tidak valid -> HTTP `404` (`"Error"`) |

### 1.2 Stateless API Routes & Health Check (Opsional / Debugging)

| Method | URI | Response Format | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/games` | `200 OK` JSON (`GameSummary[]`) | Daftar ringkas seluruh game (untuk inspeksi cepat atau integrasi eksternal). |
| `GET` | `/api/games/{slug}` | `200 OK` JSON (`GameDetail`) / `404` | Payload JSON lengkap satu game (identik dengan prop `game` di `Games/Show`). |
| `GET` | `/up` | `200 OK` | Endpoint health check bawaan Laravel. |

---

## 2. Shared Global Props (`share` di `bootstrap/app.go` — Laravel Go)

Dikirim secara otomatis pada setiap response Inertia agar navbar dan switcher selalu tersedia tanpa duplikasi logic di setiap handler:

```ts
export interface SharedProps {
    appName: string;
    lastUpdated: string; // ISO date string, contoh: "2026-12-07"
    navGames: NavGameItem[];
}

export interface NavGameItem {
    slug: GameSlug;
    name: string;
    shortName: string;
    iconUrl: string;
    accentColor: string; // Hex color untuk indikator navbar
    completionPercent: number;
}
```

---

## 3. TypeScript Interfaces (`resources/js/types/game.ts`)

```ts
export type GameSlug = 'starsavior' | 'gf2' | 'endfield' | 'warthunder' | 'strinova';

export type PlayStatus =
    | 'Active Main'
    | 'Daily Farming'
    | 'Story Catch-Up'
    | 'Seasonal Grind';

export interface MediaAsset {
    id: string;
    title: string;
    category: 'image' | 'video' | 'youtube';
    url: string;          // Path publik: /assets/games/... atau URL YouTube embed
    posterUrl?: string;   // Thumbnail/poster wajib untuk video .mp4
    caption?: string;
}

export interface Milestone {
    id: string;
    title: string;
    category: string;
    completed: boolean;
    progressText: string; // Contoh: "Chapter 5/5" atau "12 / 15 Cleared"
    completedAt?: string; // Contoh: "2026-12-01"
}

export interface ActivityLog {
    id: string;
    gameSlug: GameSlug;
    gameName: string;
    title: string;
    detail: string;
    date: string;         // Format "YYYY-MM-DD"
    tag: string;          // Contoh: "Promotion", "Story", "Research", "Clear"
}

export interface GameTheme {
    primaryHex: string;
    secondaryHex: string;
    badgeBgClass: string;
    heroOverlayClass: string;
}

export interface SteamAchievementSummary {
    unlocked: number;
    total: number;
    percent: number; // 0 - 100
}

export type SteamSyncStatus = 'synced' | 'partial' | 'fallback' | 'disabled';

export interface SteamProfile {
    steamId: string;
    personaName: string;
    avatarUrl: string;
    profileUrl: string;
    currentGame?: string;
}

export interface SteamSyncMeta {
    status: SteamSyncStatus;
    syncedAt?: string; // ISO timestamp atau "YYYY-MM-DD HH:mm"
    message?: string;
}

export interface SteamAchievement {
    apiName: string;
    name: string;
    description: string;
    achieved: boolean;
    unlockedAt?: string; // Format "YYYY-MM-DD" jika achieved=true
    iconUrl?: string;
    iconGrayUrl?: string;
}

export interface SteamScreenshot {
    id: string;
    imageUrl: string;
    thumbnailUrl?: string;
    title?: string;
    sourceUrl?: string;
}

export interface SteamGameData {
    appId: number;
    storeUrl: string;
    status: SteamSyncStatus;
    syncedAt?: string;
    totalHours?: number;
    recentHours?: number;
    lastPlayed?: string;
    achievements: SteamAchievement[];
    achievementSummary?: SteamAchievementSummary;
    screenshots: SteamScreenshot[];
}

export interface GameSummary {
    slug: GameSlug;
    name: string;
    shortName: string;
    genre: string;
    platform: string;
    status: PlayStatus;
    accountRankLabel: string;  // Contoh: "Commander Lv. 58"
    completionPercent: number; // 0 - 100
    currentObjective: string;
    lastPlayed: string;        // Format "YYYY-MM-DD"
    hoursPlayed?: number;
    steamAppId?: number;
    recentHoursPlayed?: number;
    achievementSummary?: SteamAchievementSummary;
    heroImageUrl: string;
    logoUrl: string;
    iconUrl: string;
    theme: GameTheme;
    highlightStats: {
        label: string;
        value: string;
    }[];
}

// --- Modul Spesifik per Game (Discriminated Union) ---

export interface StarSaviorStats {
    atk?: number;
    hp?: number;
    def?: number;
    spd?: number;
    critRate?: string;
    critDmg?: string;
    effectHit?: string;
    effectRes?: string;
}

export interface StarSaviorSkill {
    slot: 'Unique Passive' | 'Basic Skill' | 'Special Skill' | 'Ultimate Skill';
    name?: string;
    level?: number;
}

export interface StarSaviorArchive {
    grade?: string;
    power?: number;
    sb?: number;
    se?: number;
    sg?: number;
    c?: number;
    e?: number;
}

export interface StarSaviorGearSlot {
    slot: string;
    label?: string;
    tier?: string;
    enhance?: string;
    setName?: string;
    equipped: boolean;
}

export interface StarSaviorUnit {
    id: string;
    name: string;
    role: string;
    rarity: string;
    level: number;
    maxLevel: number;
    bondLevel: number;
    buildStatus: 'Maxed' | 'In Progress' | 'Planned';
    thumbnailUrl: string;
    standImageUrl: string;
    backImageUrl: string;
    title?: string;
    attribute?: string; // 'Sun' | 'Moon' | 'Star' | 'Order' | 'Chaos'
    element?: string;   // Alias kompatibilitas dengan attribute
    stars?: number;     // Limit Break: 0 - 3
    stellarSigil?: number; // Stellar Sigil: 0 - 7 (+2% ATK/HP/DEF per stage)
    starLink?: boolean;
    combatPower?: number;
    resonance?: number;
    affectionLevel?: number;
    stats?: StarSaviorStats;
    skills?: StarSaviorSkill[];
    stellarArchive?: StarSaviorArchive;
    gear?: StarSaviorGearSlot[];
    gearSets?: string[]; // Hingga 3 Gear Set aktif (contoh: 'Insight Set', 'Valor Set')
}

export interface StarSaviorArcana {
    id: string;
    name: string;
    level?: number;
    breakLimit: number; // 0 - 3
    imageUrl?: string;
    notes?: string;
}

export interface StarSaviorExcelMeta {
    path: string;
    loaded: boolean;
    loadedAt?: string;
    characterCount: number;
    arcanaCount: number;
}

export interface StarSaviorData {
    kind: 'starsavior';
    journeyChapter: string;
    arcanaProgress: string;
    activeEventName: string;
    activeEventBannerUrl: string;
    saviors: StarSaviorUnit[];
    arcanas: StarSaviorArcana[];
    excelSource?: StarSaviorExcelMeta;
}

export interface Gf2Doll {
    id: string;
    name: string;
    weaponClass: string;
    rarity: string;
    level: number;
    neuralHelixStage: string; // Contoh: "6/6 Keys"
    fortification: string;    // Contoh: "V1", "V3"
    avatarUrl: string;
    portraitUrl: string;
    previewVideoUrl?: string; // Path ke exilium/videos/roles-video-*.mp4
}

export interface Gf2Data {
    kind: 'gf2';
    commanderLevel: number;
    campaignChapter: string;
    weeklyBossTier: string;
    platoonName: string;
    dolls: Gf2Doll[];
}

export interface EndfieldOperator {
    id: string;
    name: string;
    element: string;
    role: string;
    rarity: number;
    level: number;
    eliteStage: string;       // Contoh: "E2 Lv.80"
    avatarUrl: string;
    artworkUrl: string;
}

export interface EndfieldData {
    kind: 'endfield';
    endministratorLevel: number;
    regionExploration: string; // Contoh: "Talos-II Valley IV — 84%"
    aicFactoryStatus: string;  // Contoh: "Tier 4 Automated Grid"
    powerOutput: string;
    operators: EndfieldOperator[];
}

export interface WarThunderBranch {
    branch: 'Aviation' | 'Ground' | 'Naval' | 'Helicopters';
    nation: string;
    nationFlagUrl: string;
    highestBr: string;         // Contoh: "12.7"
    researchedCount: number;
    totalCount: number;
}

export interface WarThunderVehicle {
    id: string;
    name: string;
    nation: string;
    branch: 'Aviation' | 'Ground' | 'Naval' | 'Helicopters';
    rank: string;              // Contoh: "Rank VIII"
    battleRating: string;      // Contoh: "12.7"
    spaded: boolean;
    imageUrl: string;
    notes: string;
}

export interface WarThunderData {
    kind: 'warthunder';
    marshalLevel: number;
    preferredMode: string;     // Contoh: "Realistic Battles (ARB / GRB)"
    silverLionsBalance: string;
    branches: WarThunderBranch[];
    featuredVehicles: WarThunderVehicle[];
}

export type StrinovaFaction = 'P.U.S' | 'The Scissors' | 'Urbino';

export type StrinovaRole =
    | 'Duelist'
    | 'Vanguard'
    | 'Controller'
    | 'Sentinel'
    | 'Support';

export interface StrinovaAgent {
    id: string;
    name: string;
    faction: StrinovaFaction;
    role: StrinovaRole;
    primaryWeapon: string;
    weaponClass: string;
    unlocked: boolean;
    isMain: boolean;
    bondLevel: number;
    activeSkill: string;
    passiveSkill: string;
    ultimateSkill: string;
    avatarUrl: string;
    portraitUrl: string;
}

export interface StrinovaData {
    kind: 'strinova';
    accountLevel: number;
    rankedTier: string;
    preferredMode: string;
    favoriteFaction: string;
    unlockedCount: number;
    totalAgents: number;
    agents: StrinovaAgent[];
}

export type GameSpecificData =
    | StarSaviorData
    | Gf2Data
    | EndfieldData
    | WarThunderData
    | StrinovaData;

export interface GameDetail {
    summary: GameSummary;
    description: string;
    heroVideoUrl?: string;
    heroPosterUrl: string;
    milestones: Milestone[];
    gallery: MediaAsset[];
    details: GameSpecificData;
    steam?: SteamGameData;
}

// --- Page Props ---

export interface DashboardPageProps {
    overview: {
        totalGames: number;
        averageCompletion: number;
        totalMilestonesCompleted: number;
        totalTrackedUnits: number;
    };
    games: GameSummary[];
    recentActivities: ActivityLog[];
    steamProfile?: SteamProfile;
    steamSync?: SteamSyncMeta;
}

export interface GameShowPageProps {
    game: GameDetail;
}

export interface ErrorPageProps {
    error: {
        status: number;
        message: string;
    };
}
```

---

## 4. Contoh Payload Aktual (Menggunakan Path Aset Terverifikasi)

### 4.1 Contoh `DashboardPageProps` (`GET /`)

```json
{
  "overview": {
    "totalGames": 4,
    "averageCompletion": 71,
    "totalMilestonesCompleted": 14,
    "totalTrackedUnits": 22
  },
  "games": [
    {
      "slug": "starsavior",
      "name": "StarSavior",
      "shortName": "StarSavior",
      "genre": "Turn-Based RPG",
      "platform": "PC / Mobile",
      "status": "Story Catch-Up",
      "accountRankLabel": "Savior Rank 42",
      "completionPercent": 64,
      "currentObjective": "Menyelesaikan Arcana Trial & Journey Chapter 04",
      "lastPlayed": "2026-12-05",
      "hoursPlayed": 48,
      "heroImageUrl": "/assets/games/starsavior/images/main-bg-fhd-KIhOYmf8.avif",
      "logoUrl": "/assets/games/starsavior/images/main-logo-en-BoKuiTCl.avif",
      "iconUrl": "/assets/games/starsavior/icons/favicon.ico",
      "theme": {
        "primaryHex": "#38BDF8",
        "secondaryHex": "#FACC15",
        "badgeBgClass": "bg-sky-500/15 text-sky-300 border-sky-500/30",
        "heroOverlayClass": "from-slate-950 via-slate-950/75 to-sky-950/30"
      },
      "highlightStats": [
        { "label": "Journey", "value": "Ch. 04" },
        { "label": "Saviors Built", "value": "5 / 5" }
      ]
    }
  ],
  "recentActivities": [
    {
      "id": "act-1",
      "gameSlug": "warthunder",
      "gameName": "War Thunder",
      "title": "F-35A Spaded Milestone",
      "detail": "Menyelesaikan seluruh modifikasi rank atas untuk jet F-35A.",
      "date": "2026-12-06",
      "tag": "Spaded"
    }
  ]
}
```

### 4.2 Contoh `GameShowPageProps` untuk `gf2` (`GET /games/gf2`)

```json
{
  "game": {
    "summary": {
      "slug": "gf2",
      "name": "Girls' Frontline 2: Exilium",
      "shortName": "GFL2: Exilium",
      "genre": "Tactical Turn-Based RPG",
      "platform": "PC Client",
      "status": "Active Main",
      "accountRankLabel": "Commander Lv. 56",
      "completionPercent": 78,
      "currentObjective": "Push Neural Helix Stage 6 untuk Squad Utama",
      "lastPlayed": "2026-12-06",
      "hoursPlayed": 132,
      "heroImageUrl": "/assets/games/gf2/exilium/images/loading-bg_f4ad41e9c5.jpg",
      "logoUrl": "/assets/games/gf2/exilium/images/GF2EXILIUM_c97e91ecec.png",
      "iconUrl": "/assets/games/gf2/exilium/images/logo-200.png",
      "theme": {
        "primaryHex": "#F59E0B",
        "secondaryHex": "#94A3B8",
        "badgeBgClass": "bg-amber-500/15 text-amber-300 border-amber-500/30",
        "heroOverlayClass": "from-zinc-950 via-zinc-950/80 to-amber-950/25"
      },
      "highlightStats": [
        { "label": "Campaign", "value": "Ch. 8 Hard" },
        { "label": "Core Dolls", "value": "5 Built" }
      ]
    },
    "description": "Progres taktis komandan di Elmo Squad bersama unit T-Doll andalan.",
    "heroVideoUrl": "/assets/games/gf2/exilium/videos/pc-all_4fce78a3af.mp4",
    "heroPosterUrl": "/assets/games/gf2/exilium/images/loading-bg_f4ad41e9c5.jpg",
    "milestones": [
      {
        "id": "gf2-m1",
        "title": "Story Campaign Chapter 8",
        "category": "Story",
        "completed": true,
        "progressText": "100% Cleared",
        "completedAt": "2026-11-28"
      }
    ],
    "gallery": [
      {
        "id": "gf2-g1",
        "title": "Elmo Squad Key Visual",
        "category": "image",
        "url": "/assets/games/gf2/exilium/images/bg_ab4d61ac33.png"
      }
    ],
    "details": {
      "kind": "gf2",
      "commanderLevel": 56,
      "campaignChapter": "Chapter 8 (Hard Mode)",
      "weeklyBossTier": "Tier 7 Cleared",
      "platoonName": "Elmo Vanguard",
      "dolls": [
        {
          "id": "faelynn",
          "name": "Faelynn",
          "weaponClass": "Assault Rifle",
          "rarity": "SSR",
          "level": 56,
          "neuralHelixStage": "6/6 Keys",
          "fortification": "V2",
          "avatarUrl": "/assets/games/gf2/exilium/images/head-Faelynn_37f8802e09.png",
          "portraitUrl": "/assets/games/gf2/exilium/images/ilus-Faelynn_af5b1e9b65.png",
          "previewVideoUrl": "/assets/games/gf2/exilium/videos/roles-video-Faelynn_d4f9660d30.mp4"
        }
      ]
    },
    "steam": {
      "appId": 3347400,
      "storeUrl": "https://store.steampowered.com/app/3347400/",
      "status": "synced",
      "syncedAt": "2026-12-10 09:15",
      "totalHours": 134,
      "recentHours": 12,
      "lastPlayed": "2026-12-09",
      "achievementSummary": {
        "unlocked": 18,
        "total": 32,
        "percent": 56
      },
      "achievements": [
        {
          "apiName": "ACH_ELMO_FIRST_SORTIE",
          "name": "Elmo Awakens",
          "description": "Complete the prologue tactical operation.",
          "achieved": true,
          "unlockedAt": "2026-10-14",
          "iconUrl": "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/3347400/icon.jpg",
          "iconGrayUrl": "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/3347400/icongray.jpg"
        }
      ],
      "screenshots": [
        {
          "id": "3399112200",
          "imageUrl": "https://images.steamusercontent.com/ugc/.../",
          "thumbnailUrl": "https://images.steamusercontent.com/ugc/.../",
          "title": "Elmo Squad Sortie",
          "sourceUrl": "https://steamcommunity.com/sharedfiles/filedetails/?id=3399112200"
        }
      ]
    }
  }
}
```

---

## 5. Aturan Perubahan Kontrak (Change Control)

1. Setiap penambahan atau penggantian nama field JSON wajib memperbarui dokumen ini terlebih dahulu.
2. Backend (**Laravel Go `encoding/json`** dengan tag `` `json:"camelCase"` ``) dan Frontend (`resources/js/types/game.ts`) wajib menjaga kesamaan 100% pada properti wajib vs opsional (pointer `*string` / `*int` dengan `omitempty` di Go ↔ `?` di TypeScript).
3. Nilai `details.kind` hanya boleh bernilai `"starsavior"`, `"gf2"`, `"endfield"`, `"warthunder"`, atau `"strinova"`.
