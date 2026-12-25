import { Head, Link } from '@inertiajs/react';
import { KpiCard } from '../components/common/KpiCard';
import { MediaImage } from '../components/common/MediaImage';
import { ProgressBar } from '../components/common/ProgressBar';
import { SteamSyncBadge } from '../components/common/SteamSyncBadge';
import { AppLayout } from '../layouts/AppLayout';
import type { DashboardPageProps } from '../types/game';

/**
 * Primary command center overview page displaying aggregate KPIs, tracked game cards, and activity timeline.
 */
export default function Dashboard({ overview, games, recentActivities, steamProfile, steamSync }: DashboardPageProps) {
    return (
        <AppLayout>
            <Head title="Dashboard — Gamer Progress" />

            <div className="space-y-8">
                <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur-md sm:p-8">
                    <div
                        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl"
                        aria-hidden="true"
                    />
                    <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl space-y-2">
                            <span className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" aria-hidden="true" />
                                Active Gaming Command Center
                            </span>
                            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                Multi-Title Progression Showcase
                            </h1>
                            <p className="text-sm leading-relaxed text-slate-300">
                                Ringkasan progres lintas{' '}
                                <span className="font-mono font-semibold text-white tabular-nums">
                                    {overview.totalGames}
                                </span>{' '}
                                judul aktif dengan rata-rata penyelesaian{' '}
                                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                                    {overview.averageCompletion}%
                                </span>
                                . Pilih kartu game untuk membuka detail skuad, riset, milestone, dan galeri media.
                            </p>
                        </div>

                        <div className="flex flex-col items-start gap-3 lg:items-end">
                            {steamProfile && (
                                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 backdrop-blur-md">
                                    <MediaImage
                                        src={steamProfile.avatarUrl}
                                        alt={steamProfile.personaName}
                                        lazy={false}
                                        fallbackLabel={steamProfile.personaName}
                                        className="h-9 w-9 shrink-0 rounded-lg border border-white/15 object-cover"
                                    />
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <a
                                                href={steamProfile.profileUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="truncate text-xs font-bold text-white transition hover:text-sky-300 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                            >
                                                {steamProfile.personaName} ↗
                                            </a>
                                            <SteamSyncBadge
                                                status={steamSync?.status ?? 'synced'}
                                                syncedAt={steamSync?.syncedAt}
                                                message={steamSync?.message}
                                            />
                                        </div>
                                        {steamProfile.currentGame && (
                                            <p className="mt-0.5 truncate font-mono text-[11px] text-emerald-300">
                                                In-Game: {steamProfile.currentGame}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400">
                                {!steamProfile && steamSync && (
                                    <SteamSyncBadge
                                        status={steamSync.status}
                                        syncedAt={steamSync.syncedAt}
                                        message={steamSync.message}
                                    />
                                )}
                                <span className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5 tabular-nums">
                                    {overview.totalMilestonesCompleted} Milestones Cleared
                                </span>
                                <span className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5 tabular-nums">
                                    {overview.totalTrackedUnits} Tracked Units
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-label="Aggregate KPIs" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard
                        label="Active Games"
                        value={overview.totalGames}
                        subtext="Judul terpantau aktif"
                        accentHex="#38BDF8"
                    />
                    <KpiCard
                        label="Avg Progress"
                        value={`${overview.averageCompletion}%`}
                        subtext="Rata-rata komplesi global"
                        accentHex="#F59E0B"
                    />
                    <KpiCard
                        label="Milestones Cleared"
                        value={overview.totalMilestonesCompleted}
                        subtext="Target utama terselesaikan"
                        accentHex="#10B981"
                    />
                    <KpiCard
                        label="Tracked Units"
                        value={overview.totalTrackedUnits}
                        subtext="Savior, T-Doll, Operator, Vehicle & Agent"
                        accentHex="#EAB308"
                    />
                </section>

                <section aria-labelledby="games-heading" className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 id="games-heading" className="text-lg font-bold tracking-tight text-white">
                                Tracked Game Library
                            </h2>
                            <p className="text-xs text-slate-400">
                                Hover untuk prefetch instan, klik untuk membuka command detail tiap game
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:[&>:last-child:nth-child(odd)]:col-span-2">
                        {games.map((game) => (
                            <Link
                                key={game.slug}
                                href={`/games/${game.slug}`}
                                prefetch
                                className="group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-white/25 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none sm:p-6"
                            >
                                <MediaImage
                                    src={game.heroImageUrl}
                                    alt={`${game.name} cover artwork`}
                                    lazy={false}
                                    fallbackLabel={game.shortName}
                                    fallbackAccentHex={game.theme.primaryHex}
                                    className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105 group-hover:opacity-65"
                                />
                                <div
                                    className={`absolute inset-0 bg-gradient-to-t ${game.theme.heroOverlayClass}`}
                                    aria-hidden="true"
                                />

                                <div className="relative flex items-start justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-slate-950/80 p-1.5 backdrop-blur-md">
                                            <MediaImage
                                                src={game.logoUrl}
                                                alt={`${game.name} logo`}
                                                lazy={false}
                                                fallbackLabel={game.shortName}
                                                fallbackAccentHex={game.theme.primaryHex}
                                                className="h-full w-full object-contain"
                                            />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold tracking-tight text-white">{game.name}</h3>
                                            <p className="text-xs text-slate-300">
                                                {game.genre} • {game.platform}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${game.theme.badgeBgClass}`}
                                    >
                                        {game.status}
                                    </span>
                                </div>

                                <div className="relative mt-6 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                                        <span className="font-mono font-semibold text-white">
                                            {game.accountRankLabel}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-slate-300 tabular-nums">
                                            {game.hoursPlayed !== undefined && <span>{game.hoursPlayed}h played</span>}
                                            {game.recentHoursPlayed !== undefined && game.recentHoursPlayed > 0 && (
                                                <span className="rounded border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                                                    +{game.recentHoursPlayed}h / 2 wks
                                                </span>
                                            )}
                                            <span>Last: {game.lastPlayed}</span>
                                        </div>
                                    </div>

                                    <ProgressBar
                                        value={game.completionPercent}
                                        label="Overall Completion"
                                        accentHex={game.theme.primaryHex}
                                        size="md"
                                    />

                                    <div className="flex flex-wrap items-center gap-2">
                                        {game.highlightStats.map((stat) => (
                                            <div
                                                key={stat.label}
                                                className="rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1 text-xs backdrop-blur-sm"
                                            >
                                                <span className="text-slate-400">{stat.label}: </span>
                                                <span className="font-mono font-semibold text-slate-100 tabular-nums">
                                                    {stat.value}
                                                </span>
                                            </div>
                                        ))}
                                        {game.achievementSummary && game.achievementSummary.total > 0 && (
                                            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs backdrop-blur-sm">
                                                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                                                    {game.achievementSummary.unlocked}/{game.achievementSummary.total}{' '}
                                                    Achievements ({game.achievementSummary.percent}%)
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3 text-xs">
                                        <p className="line-clamp-1 text-slate-200">
                                            <span className="font-semibold text-slate-400">Objective: </span>
                                            {game.currentObjective}
                                        </p>
                                        <span
                                            className="shrink-0 font-mono font-semibold transition group-hover:translate-x-0.5"
                                            style={{ color: game.theme.primaryHex }}
                                        >
                                            Open →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="timeline-heading" className="space-y-4">
                    <div>
                        <h2 id="timeline-heading" className="text-lg font-bold tracking-tight text-white">
                            Recent Progress Timeline
                        </h2>
                        <p className="text-xs text-slate-400">Catatan pencapaian terbaru lintas seluruh game</p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md sm:p-6">
                        {recentActivities.length === 0 ? (
                            <p className="text-sm text-slate-400">Belum ada aktivitas tercatat.</p>
                        ) : (
                            <ol className="space-y-4">
                                {recentActivities.map((activity) => (
                                    <li
                                        key={activity.id}
                                        className="flex flex-col gap-2 border-b border-white/10 pb-4 last:border-b-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs text-slate-400 tabular-nums">
                                                    {activity.date}
                                                </span>
                                                <Link
                                                    href={`/games/${activity.gameSlug}`}
                                                    prefetch
                                                    className="rounded-md border border-white/10 bg-slate-950/80 px-2 py-0.5 text-xs font-semibold text-sky-300 transition hover:border-sky-400/40 hover:text-sky-200 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                                >
                                                    {activity.gameName}
                                                </Link>
                                                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-slate-300 uppercase">
                                                    {activity.tag}
                                                </span>
                                            </div>
                                            <h3 className="text-sm font-semibold text-white">{activity.title}</h3>
                                            <p className="text-xs leading-relaxed text-slate-400">{activity.detail}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
