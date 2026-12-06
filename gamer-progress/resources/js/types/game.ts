export type GameSlug = 'starsavior' | 'gf2' | 'endfield' | 'warthunder';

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
    heroImageUrl: string;
    logoUrl: string;
    iconUrl: string;
    theme: GameTheme;
    highlightStats: {
        label: string;
        value: string;
    }[];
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
}

export interface StarSaviorData {
    kind: 'starsavior';
    journeyChapter: string;
    arcanaProgress: string;
    activeEventName: string;
    activeEventBannerUrl: string;
    saviors: StarSaviorUnit[];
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

export type GameSpecificData = StarSaviorData | Gf2Data | EndfieldData | WarThunderData;

export interface GameDetail {
    summary: GameSummary;
    description: string;
    heroVideoUrl?: string;
    heroPosterUrl: string;
    milestones: Milestone[];
    gallery: MediaAsset[];
    details: GameSpecificData;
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
