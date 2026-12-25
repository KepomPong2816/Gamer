import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { MediaGallery } from '../../components/common/MediaGallery';
import { MediaImage } from '../../components/common/MediaImage';
import { MediaModal } from '../../components/common/MediaModal';
import type { ModalMediaAsset } from '../../components/common/MediaModal';
import { MilestoneList } from '../../components/common/MilestoneList';
import { ProgressBar } from '../../components/common/ProgressBar';
import { SteamAchievementsSection } from '../../components/common/SteamAchievementsSection';
import { SteamScreenshotsSection } from '../../components/common/SteamScreenshotsSection';
import { EndfieldView } from '../../components/games/endfield/EndfieldView';
import { Gf2View } from '../../components/games/gf2/Gf2View';
import { StarSaviorArcanaTab } from '../../components/games/starsavior/StarSaviorArcanaTab';
import { StarSaviorView } from '../../components/games/starsavior/StarSaviorView';
import { StrinovaView } from '../../components/games/strinova/StrinovaView';
import { WarThunderView } from '../../components/games/warthunder/WarThunderView';
import { AppLayout } from '../../layouts/AppLayout';
import type { GameDetail, GameShowPageProps, GameSpecificData, MediaAsset } from '../../types/game';

type DetailTab = 'overview' | 'roster' | 'arcana' | 'milestones' | 'achievements' | 'gallery';

function getRosterCount(details: GameSpecificData): number {
    switch (details.kind) {
        case 'starsavior':
            return details.saviors.length;
        case 'gf2':
            return details.dolls.length;
        case 'endfield':
            return details.operators.length;
        case 'warthunder':
            return details.featuredVehicles.length;
        case 'strinova':
            return details.agents.length;
    }
}

function renderGameModule(
    details: GameSpecificData,
    mode: 'overview' | 'roster',
    accentHex: string,
    onOpenMedia: (asset: MediaAsset) => void,
) {
    switch (details.kind) {
        case 'starsavior':
            return <StarSaviorView data={details} mode={mode} accentHex={accentHex} onOpenMedia={onOpenMedia} />;
        case 'gf2':
            return <Gf2View data={details} mode={mode} accentHex={accentHex} onOpenMedia={onOpenMedia} />;
        case 'endfield':
            return <EndfieldView data={details} mode={mode} accentHex={accentHex} onOpenMedia={onOpenMedia} />;
        case 'warthunder':
            return <WarThunderView data={details} mode={mode} accentHex={accentHex} onOpenMedia={onOpenMedia} />;
        case 'strinova':
            return <StrinovaView data={details} mode={mode} accentHex={accentHex} />;
    }
}

function GameShowContent({ game }: { game: GameDetail }) {
    const [activeTab, setActiveTab] = useState<DetailTab>('overview');
    const [activeMedia, setActiveMedia] = useState<ModalMediaAsset | null>(null);

    const { summary, description, heroVideoUrl, heroPosterUrl, milestones, gallery, details, steam } = game;
    const accentHex = summary.theme.primaryHex;
    const completedMilestones = milestones.filter((item) => item.completed).length;
    const rosterCount = getRosterCount(details);
    const steamAchievements = steam?.achievements ?? [];
    const steamScreenshots = steam?.screenshots ?? [];

    const achievementSummary = steam?.achievementSummary ?? summary.achievementSummary;
    const achievementBadge =
        achievementSummary && achievementSummary.total > 0
            ? `${achievementSummary.unlocked}/${achievementSummary.total}`
            : steamAchievements.length > 0
              ? `${steamAchievements.filter((item) => item.achieved).length}/${steamAchievements.length}`
              : undefined;

    const isStarSavior = details.kind === 'starsavior';
    const rosterLabel =
        details.kind === 'starsavior' ? 'Characters' : details.kind === 'strinova' ? 'Agents' : 'Roster / Lineup';
    const tabs: { key: DetailTab; label: string; badge?: string }[] = [
        { key: 'overview', label: 'Overview & Domain Stats' },
        { key: 'roster', label: rosterLabel, badge: String(rosterCount) },
        ...(isStarSavior
            ? [{ key: 'arcana' as DetailTab, label: 'Arcana', badge: String(details.arcanas.length) }]
            : []),
        { key: 'milestones', label: 'Milestones', badge: `${completedMilestones}/${milestones.length}` },
        { key: 'achievements', label: 'Achievements', badge: achievementBadge },
        { key: 'gallery', label: 'Media Gallery', badge: String(gallery.length + steamScreenshots.length) },
    ];

    const openHeroVideo = () => {
        if (!heroVideoUrl) {
            return;
        }
        setActiveMedia({
            id: `${summary.slug}-hero-video`,
            title: `${summary.name} — Showcase Video`,
            category: 'video',
            url: heroVideoUrl,
            posterUrl: heroPosterUrl,
            caption: `Video showcase resmi ${summary.name}. Dimuat secara on-demand.`,
        });
    };

    return (
        <div className="space-y-6">
            <section className="relative min-h-[280px] overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                <MediaImage
                    src={summary.heroImageUrl}
                    alt={`${summary.name} hero background`}
                    lazy={false}
                    fallbackLabel={summary.shortName}
                    fallbackAccentHex={accentHex}
                    className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div
                    className={`absolute inset-0 bg-gradient-to-t ${summary.theme.heroOverlayClass}`}
                    aria-hidden="true"
                />

                <div className="relative flex min-h-[280px] flex-col justify-between gap-6 p-5 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Link
                            href="/"
                            prefetch
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-white/30 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                        >
                            ← Dashboard
                        </Link>

                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-sm ${summary.theme.badgeBgClass}`}
                            >
                                {summary.status}
                            </span>

                            {steam?.storeUrl && (
                                <a
                                    href={steam.storeUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-white/40 hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                >
                                    Open on Steam ↗
                                </a>
                            )}

                            {heroVideoUrl && (
                                <button
                                    type="button"
                                    onClick={openHeroVideo}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/80 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                    style={{ borderColor: `${accentHex}77` }}
                                >
                                    <span style={{ color: accentHex }} aria-hidden="true">
                                        ▶
                                    </span>
                                    Play Showcase Video
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-slate-950/85 p-2 backdrop-blur-md sm:h-16 sm:w-16">
                                    <MediaImage
                                        src={summary.logoUrl}
                                        alt={`${summary.name} logo`}
                                        lazy={false}
                                        fallbackLabel={summary.shortName}
                                        fallbackAccentHex={accentHex}
                                        className="h-full w-full object-contain"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                        {summary.name}
                                    </h1>
                                    <p className="max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                                        {description}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                            <span className="rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1 font-mono font-semibold text-white">
                                {summary.accountRankLabel}
                            </span>
                            <span className="rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1">
                                {summary.genre}
                            </span>
                            <span className="rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1">
                                {summary.platform}
                            </span>
                            {summary.hoursPlayed !== undefined && (
                                <span className="rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1 font-mono tabular-nums">
                                    {summary.hoursPlayed}h Played
                                </span>
                            )}
                            {summary.recentHoursPlayed !== undefined && summary.recentHoursPlayed > 0 && (
                                <span className="rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 font-mono font-semibold text-sky-300 tabular-nums">
                                    +{summary.recentHoursPlayed}h (2 wks)
                                </span>
                            )}
                            <span className="rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1 font-mono tabular-nums">
                                Last: {summary.lastPlayed}
                            </span>
                        </div>

                        <div className="max-w-xl">
                            <ProgressBar
                                value={summary.completionPercent}
                                label="Overall Progression"
                                accentHex={accentHex}
                                size="lg"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div
                role="tablist"
                aria-label={`${summary.name} sections`}
                className="no-scrollbar flex items-center gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/80 p-2 backdrop-blur-md"
            >
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                isActive
                                    ? 'bg-slate-800 text-white shadow-sm'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                            }`}
                            style={
                                isActive
                                    ? {
                                          borderBottom: `2px solid ${accentHex}`,
                                      }
                                    : undefined
                            }
                        >
                            <span>{tab.label}</span>
                            {tab.badge && (
                                <span
                                    className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] tabular-nums"
                                    style={isActive ? { color: accentHex } : undefined}
                                >
                                    {tab.badge}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'overview' && (
                <div className="space-y-6">
                    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                Current Active Objective
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">{summary.currentObjective}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {summary.highlightStats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2 text-xs"
                                >
                                    <span className="text-slate-400">{stat.label}: </span>
                                    <span className="font-mono font-bold tabular-nums" style={{ color: accentHex }}>
                                        {stat.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {renderGameModule(details, 'overview', accentHex, setActiveMedia)}
                </div>
            )}

            {activeTab === 'roster' && renderGameModule(details, 'roster', accentHex, setActiveMedia)}

            {activeTab === 'arcana' && details.kind === 'starsavior' && (
                <StarSaviorArcanaTab
                    arcanas={details.arcanas}
                    accentHex={accentHex}
                    excelSource={details.excelSource}
                />
            )}

            {activeTab === 'milestones' && <MilestoneList milestones={milestones} accentHex={accentHex} />}

            {activeTab === 'achievements' && (
                <SteamAchievementsSection steam={steam} gameName={summary.name} accentHex={accentHex} />
            )}

            {activeTab === 'gallery' && (
                <div className="space-y-8">
                    <MediaGallery items={gallery} onSelect={setActiveMedia} accentHex={accentHex} />
                    {steamScreenshots.length > 0 && (
                        <SteamScreenshotsSection
                            screenshots={steamScreenshots}
                            gameName={summary.name}
                            accentHex={accentHex}
                            onSelect={setActiveMedia}
                        />
                    )}
                </div>
            )}

            <MediaModal asset={activeMedia} onClose={() => setActiveMedia(null)} accentHex={accentHex} />
        </div>
    );
}

/**
 * Dynamic game detail page dispatching domain-specific modules via discriminated union.
 */
export default function Show({ game }: GameShowPageProps) {
    return (
        <AppLayout activeSlug={game.summary.slug} accentHex={game.summary.theme.primaryHex}>
            <Head title={`${game.summary.name} — Gamer Progress`}>
                <link rel="icon" href={game.summary.iconUrl} />
            </Head>

            <GameShowContent key={game.summary.slug} game={game} />
        </AppLayout>
    );
}
