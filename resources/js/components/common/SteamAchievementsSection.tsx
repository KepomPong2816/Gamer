import { useMemo, useState } from 'react';
import type { SteamGameData, SteamSyncStatus } from '../../types/game';
import { MediaImage } from './MediaImage';
import { ProgressBar } from './ProgressBar';
import { SteamSyncBadge } from './SteamSyncBadge';

interface SteamAchievementsSectionProps {
    steam?: SteamGameData;
    gameName: string;
    accentHex: string;
}

type AchievementFilter = 'all' | 'unlocked' | 'locked';

function getEmptyStateMessage(status: SteamSyncStatus, gameName: string): { title: string; detail: string } {
    switch (status) {
        case 'disabled':
            return {
                title: 'Sinkronisasi Steam Belum Diaktifkan',
                detail: 'Konfigurasikan STEAM_API_KEY dan STEAM_ID di .env backend untuk memuat achievement Steam secara langsung.',
            };
        case 'fallback':
            return {
                title: 'Data Steam Sedang Tidak Dapat Dijangkau',
                detail: `Gagal menghubungi Steam Web API untuk ${gameName}, atau profil/Game Details pada akun Steam masih berstatus privat.`,
            };
        case 'partial':
        case 'synced':
            return {
                title: `Belum Ada Steam Achievements untuk ${gameName}`,
                detail: 'Game ini belum memiliki schema Steam Achievements publik atau belum ada statistik achievement yang tersedia.',
            };
    }
}

/**
 * Displays Steam achievement summary, sync badge, search/status filters, and icon grid with graceful empty state.
 */
export function SteamAchievementsSection({ steam, gameName, accentHex }: SteamAchievementsSectionProps) {
    const [filter, setFilter] = useState<AchievementFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const achievements = useMemo(() => steam?.achievements ?? [], [steam?.achievements]);
    const status: SteamSyncStatus = steam?.status ?? 'disabled';

    const counts = useMemo(() => {
        const unlocked = achievements.filter((item) => item.achieved).length;
        const total = achievements.length;
        return {
            all: total,
            unlocked,
            locked: total - unlocked,
        };
    }, [achievements]);

    const summary = useMemo(() => {
        if (steam?.achievementSummary) {
            return steam.achievementSummary;
        }
        const total = counts.all;
        const unlocked = counts.unlocked;
        const percent = total > 0 ? Math.round((unlocked / total) * 100) : 0;
        return { unlocked, total, percent };
    }, [steam?.achievementSummary, counts]);

    const filteredAchievements = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return achievements.filter((item) => {
            const matchesFilter =
                filter === 'all' || (filter === 'unlocked' && item.achieved) || (filter === 'locked' && !item.achieved);
            const matchesQuery =
                query.length === 0 ||
                item.name.toLowerCase().includes(query) ||
                item.description.toLowerCase().includes(query);
            return matchesFilter && matchesQuery;
        });
    }, [achievements, filter, searchQuery]);

    const filterTabs: { key: AchievementFilter; label: string; count: number }[] = [
        { key: 'all', label: 'All', count: counts.all },
        { key: 'unlocked', label: 'Unlocked', count: counts.unlocked },
        { key: 'locked', label: 'Locked', count: counts.locked },
    ];

    const emptyState = getEmptyStateMessage(status, gameName);

    return (
        <div className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-base font-bold text-white">Steam Achievements</h2>
                            <SteamSyncBadge status={status} syncedAt={steam?.syncedAt} />
                        </div>
                        {steam?.syncedAt && (
                            <p className="font-mono text-xs text-slate-400 tabular-nums">Last Sync: {steam.syncedAt}</p>
                        )}
                    </div>

                    {steam?.storeUrl && (
                        <a
                            href={steam.storeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none sm:self-center"
                        >
                            Open on Steam ↗
                        </a>
                    )}
                </div>

                {summary.total > 0 && (
                    <div className="mt-4">
                        <ProgressBar
                            value={summary.percent}
                            label={`${summary.unlocked} / ${summary.total} Unlocked`}
                            accentHex={accentHex}
                            size="lg"
                        />
                    </div>
                )}
            </div>

            {achievements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/60 p-8 text-center backdrop-blur-md">
                    <p className="text-sm font-semibold text-white">{emptyState.title}</p>
                    <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-slate-400">
                        {emptyState.detail}
                    </p>
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter Steam achievements">
                            {filterTabs.map((tab) => {
                                const active = filter === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setFilter(tab.key)}
                                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                            active
                                                ? 'border-white/25 bg-slate-800 text-white'
                                                : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/20 hover:text-slate-200'
                                        }`}
                                        style={
                                            active
                                                ? {
                                                      borderColor: `${accentHex}77`,
                                                      backgroundColor: `${accentHex}1f`,
                                                  }
                                                : undefined
                                        }
                                    >
                                        <span>{tab.label}</span>
                                        <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Cari nama atau deskripsi achievement..."
                            aria-label="Cari achievement"
                            className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none sm:w-72"
                        />
                    </div>

                    {filteredAchievements.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center">
                            <p className="text-sm text-slate-300">
                                Tidak ada achievement yang cocok dengan filter atau kata kunci pencarian.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setFilter('all');
                                    setSearchQuery('');
                                }}
                                className="mt-3 rounded-lg border border-white/15 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                            >
                                Reset Filter
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredAchievements.map((ach) => {
                                const iconSrc = ach.achieved
                                    ? (ach.iconUrl ?? '')
                                    : (ach.iconGrayUrl ?? ach.iconUrl ?? '');

                                return (
                                    <article
                                        key={ach.apiName}
                                        className={`flex items-start gap-3.5 rounded-xl border p-4 backdrop-blur-md transition ${
                                            ach.achieved
                                                ? 'border-white/15 bg-slate-900/85 hover:border-white/25'
                                                : 'border-white/5 bg-slate-900/50 opacity-80'
                                        }`}
                                    >
                                        <MediaImage
                                            src={iconSrc}
                                            alt={ach.name}
                                            lazy
                                            fallbackLabel="ACH"
                                            fallbackAccentHex={ach.achieved ? accentHex : '#64748B'}
                                            className={`h-12 w-12 shrink-0 rounded-lg border object-cover ${
                                                ach.achieved
                                                    ? 'border-white/20'
                                                    : 'border-white/10 opacity-50 grayscale'
                                            }`}
                                        />

                                        <div className="min-w-0 flex-1 space-y-1.5">
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="text-sm font-semibold text-white">{ach.name}</h3>
                                                <span
                                                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                                        ach.achieved
                                                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                                            : 'border-white/10 bg-slate-800/80 text-slate-400'
                                                    }`}
                                                >
                                                    {ach.achieved ? 'Unlocked' : 'Locked'}
                                                </span>
                                            </div>

                                            <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                                                {ach.description || 'Hidden achievement or no description provided.'}
                                            </p>

                                            {ach.achieved && ach.unlockedAt && (
                                                <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                                                    Unlocked: {ach.unlockedAt}
                                                </p>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
