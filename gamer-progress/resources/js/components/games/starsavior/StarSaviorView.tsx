import { useMemo, useState } from 'react';
import type { MediaAsset, StarSaviorData, StarSaviorUnit } from '../../../types/game';
import { KpiCard } from '../../common/KpiCard';
import { MediaImage } from '../../common/MediaImage';
import { ProgressBar } from '../../common/ProgressBar';

interface StarSaviorViewProps {
    data: StarSaviorData;
    mode: 'overview' | 'roster';
    accentHex: string;
    onOpenMedia: (asset: MediaAsset) => void;
}

type BuildFilter = 'All' | StarSaviorUnit['buildStatus'];

const BUILD_STATUS_CLASS: Record<StarSaviorUnit['buildStatus'], string> = {
    Maxed: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
    'In Progress': 'border-sky-500/30 bg-sky-500/15 text-sky-300',
    Planned: 'border-slate-500/30 bg-slate-500/15 text-slate-300',
};

/**
 * StarSavior progression overview, active event banner, and 5-Savior formation roster.
 */
export function StarSaviorView({ data, mode, accentHex, onOpenMedia }: StarSaviorViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [buildFilter, setBuildFilter] = useState<BuildFilter>('All');

    const maxedCount = useMemo(
        () => data.saviors.filter((unit) => unit.buildStatus === 'Maxed').length,
        [data.saviors],
    );

    const avgBond = useMemo(() => {
        if (data.saviors.length === 0) {
            return '0.0';
        }
        const total = data.saviors.reduce((acc, unit) => acc + unit.bondLevel, 0);
        return (total / data.saviors.length).toFixed(1);
    }, [data.saviors]);

    const filteredSaviors = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return data.saviors.filter((unit) => {
            const matchesStatus = buildFilter === 'All' || unit.buildStatus === buildFilter;
            const matchesQuery =
                query.length === 0 ||
                unit.name.toLowerCase().includes(query) ||
                unit.role.toLowerCase().includes(query);
            return matchesStatus && matchesQuery;
        });
    }, [data.saviors, searchQuery, buildFilter]);

    const inspectUnitArt = (unit: StarSaviorUnit) => {
        onOpenMedia({
            id: `starsavior-art-${unit.id}`,
            title: `${unit.name} — ${unit.role} (${unit.rarity})`,
            category: 'image',
            url: unit.standImageUrl,
            caption: `Lv. ${unit.level}/${unit.maxLevel} • Bond Lv. ${unit.bondLevel} • Status: ${unit.buildStatus}`,
        });
    };

    if (mode === 'overview') {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard label="Journey Chapter" value={data.journeyChapter} accentHex={accentHex} />
                    <KpiCard label="Arcana Trial" value={data.arcanaProgress} accentHex={accentHex} />
                    <KpiCard
                        label="Saviors Maxed"
                        value={`${maxedCount} / ${data.saviors.length}`}
                        subtext="Core 5-Savior Formation"
                        accentHex="#FACC15"
                    />
                    <KpiCard label="Average Bond" value={`Lv. ${avgBond}`} accentHex="#38BDF8" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-md lg:col-span-3">
                        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                            <div>
                                <p className="font-mono text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                                    Active Limited Event
                                </p>
                                <h3 className="text-base font-bold text-white">{data.activeEventName}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    onOpenMedia({
                                        id: 'starsavior-active-event',
                                        title: data.activeEventName,
                                        category: 'image',
                                        url: data.activeEventBannerUrl,
                                        caption: 'Banner event musiman aktif StarSavior.',
                                    })
                                }
                                className="rounded-lg border border-white/15 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                            >
                                Inspect Banner
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                onOpenMedia({
                                    id: 'starsavior-active-event',
                                    title: data.activeEventName,
                                    category: 'image',
                                    url: data.activeEventBannerUrl,
                                    caption: 'Banner event musiman aktif StarSavior.',
                                })
                            }
                            className="group relative block aspect-[16/8] w-full overflow-hidden bg-slate-950 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                        >
                            <MediaImage
                                src={data.activeEventBannerUrl}
                                alt={data.activeEventName}
                                lazy
                                fallbackLabel="EVENT"
                                fallbackAccentHex={accentHex}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                        </button>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md lg:col-span-2">
                        <h3 className="text-sm font-bold tracking-wide text-white uppercase">
                            Core 5-Savior Formation
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">Ringkasan level dan status build squad utama</p>

                        <ul className="mt-4 space-y-3">
                            {data.saviors.map((unit) => (
                                <li
                                    key={unit.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-2.5"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <MediaImage
                                            src={unit.thumbnailUrl}
                                            alt={unit.name}
                                            lazy
                                            fallbackLabel={unit.name}
                                            fallbackAccentHex={accentHex}
                                            className="h-10 w-10 shrink-0 rounded-lg border border-white/10 object-cover"
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-white">{unit.name}</p>
                                            <p className="truncate text-xs text-slate-400">
                                                {unit.role} • {unit.rarity}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                                            Lv. {unit.level}/{unit.maxLevel}
                                        </p>
                                        <span
                                            className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${BUILD_STATUS_CLASS[unit.buildStatus]}`}
                                        >
                                            {unit.buildStatus}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        );
    }

    const filterStatuses: BuildFilter[] = ['All', 'Maxed', 'In Progress', 'Planned'];

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter Savior build status">
                    {filterStatuses.map((status) => {
                        const active = buildFilter === status;
                        return (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setBuildFilter(status)}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                    active
                                        ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                                        : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                }`}
                            >
                                {status}
                            </button>
                        );
                    })}
                </div>

                <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari Savior atau role..."
                    aria-label="Cari Savior atau role"
                    className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none sm:w-64"
                />
            </div>

            {filteredSaviors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada Savior yang cocok dengan filter pencarian.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredSaviors.map((unit) => {
                        const levelPercent = unit.maxLevel > 0 ? (unit.level / unit.maxLevel) * 100 : 0;
                        return (
                            <article
                                key={unit.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur-md transition hover:border-sky-400/40"
                            >
                                <div className="relative h-52 overflow-hidden bg-slate-950">
                                    <MediaImage
                                        src={unit.backImageUrl}
                                        alt={`${unit.name} backdrop`}
                                        lazy
                                        fallbackLabel={unit.name}
                                        fallbackAccentHex={accentHex}
                                        className="h-full w-full object-cover opacity-45 transition duration-300 group-hover:scale-105"
                                    />
                                    <MediaImage
                                        src={unit.standImageUrl}
                                        alt={`${unit.name} full stand art`}
                                        lazy
                                        fallbackLabel={unit.name}
                                        fallbackAccentHex={accentHex}
                                        className="absolute inset-0 h-full w-full object-contain pt-2 transition duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40" />

                                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                        <span className="rounded border border-amber-400/40 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                                            {unit.rarity}
                                        </span>
                                        <span className="rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                                            {unit.role}
                                        </span>
                                    </div>

                                    <span
                                        className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${BUILD_STATUS_CLASS[unit.buildStatus]}`}
                                    >
                                        {unit.buildStatus}
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col justify-between space-y-4 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <MediaImage
                                                src={unit.thumbnailUrl}
                                                alt={`${unit.name} avatar`}
                                                lazy
                                                fallbackLabel={unit.name}
                                                fallbackAccentHex={accentHex}
                                                className="h-10 w-10 rounded-lg border border-white/15 object-cover"
                                            />
                                            <div>
                                                <h3 className="text-base font-bold text-white">{unit.name}</h3>
                                                <p className="font-mono text-xs text-slate-400 tabular-nums">
                                                    Bond Lv. {unit.bondLevel}
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => inspectUnitArt(unit)}
                                            className="rounded-lg border border-white/15 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                        >
                                            Inspect
                                        </button>
                                    </div>

                                    <ProgressBar
                                        value={levelPercent}
                                        label={`Level ${unit.level} / ${unit.maxLevel}`}
                                        accentHex={accentHex}
                                        size="sm"
                                    />
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
