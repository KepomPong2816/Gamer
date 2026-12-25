export type GameSlug = 'starsavior' | 'gf2' | 'endfield' | 'warthunder' | 'strinova';

export type PlayStatus = 'Active Main' | 'Daily Farming' | 'Story Catch-Up' | 'Seasonal Grind';

export interface NavGameItem {
    slug: GameSlug;
    name: string;
    shortName: string;
    iconUrl: string;
    accentColor: string;
    completionPercent: number;
}

export interface SharedProps {
    [key: string]: unknown;
    appName: string;
    lastUpdated: string;
    navGames: NavGameItem[];
}

export interface MediaAsset {
    id: string;
    title: string;
    category: 'image' | 'video' | 'youtube';
    url: string;
    posterUrl?: string;
    caption?: string;
}

export interface Milestone {
    id: string;
    title: string;
    category: string;
    completed: boolean;
    progressText: string;
    completedAt?: string;
}

export interface ActivityLog {
    id: string;
    gameSlug: GameSlug;
    gameName: string;
    title: string;
    detail: string;
    date: string;
    tag: string;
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
    percent: number;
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
    syncedAt?: string;
    message?: string;
}

export interface SteamAchievement {
    apiName: string;
    name: string;
    description: string;
    achieved: boolean;
    unlockedAt?: string;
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
    accountRankLabel: string;
    completionPercent: number;
    currentObjective: string;
    lastPlayed: string;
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
    attribute?: string;
    element?: string;
    stars?: number;
    stellarSigil?: number;
    starLink?: boolean;
    combatPower?: number;
    resonance?: number;
    affectionLevel?: number;
    stats?: StarSaviorStats;
    skills?: StarSaviorSkill[];
    stellarArchive?: StarSaviorArchive;
    gear?: StarSaviorGearSlot[];
    gearSets?: string[];
}

export interface StarSaviorArcana {
    id: string;
    name: string;
    level?: number;
    breakLimit: number;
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
    neuralHelixStage: string;
    fortification: string;
    avatarUrl: string;
    portraitUrl: string;
    previewVideoUrl?: string;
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
    eliteStage: string;
    avatarUrl: string;
    artworkUrl: string;
}

export interface EndfieldData {
    kind: 'endfield';
    endministratorLevel: number;
    regionExploration: string;
    aicFactoryStatus: string;
    powerOutput: string;
    operators: EndfieldOperator[];
}

export interface WarThunderBranch {
    branch: 'Aviation' | 'Ground' | 'Naval' | 'Helicopters';
    nation: string;
    nationFlagUrl: string;
    highestBr: string;
    researchedCount: number;
    totalCount: number;
}

export interface WarThunderVehicle {
    id: string;
    name: string;
    nation: string;
    branch: 'Aviation' | 'Ground' | 'Naval' | 'Helicopters';
    rank: string;
    battleRating: string;
    spaded: boolean;
    imageUrl: string;
    notes: string;
}

export interface WarThunderData {
    kind: 'warthunder';
    marshalLevel: number;
    preferredMode: string;
    silverLionsBalance: string;
    branches: WarThunderBranch[];
    featuredVehicles: WarThunderVehicle[];
}

export type StrinovaFaction = 'P.U.S' | 'The Scissors' | 'Urbino';

export type StrinovaRole = 'Duelist' | 'Vanguard' | 'Controller' | 'Sentinel' | 'Support';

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

export type GameSpecificData = StarSaviorData | Gf2Data | EndfieldData | WarThunderData | StrinovaData;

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
