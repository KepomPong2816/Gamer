import { useMemo, useState } from 'react';
import type { MediaAsset, StarSaviorData, StarSaviorUnit } from '../../../types/game';
import { KpiCard } from '../../common/KpiCard';
import { MediaImage } from '../../common/MediaImage';
import { ProgressBar } from '../../common/ProgressBar';
import { StarSaviorCharacterModal } from './StarSaviorCharacterModal';

interface StarSaviorViewProps {
    data: StarSaviorData;
    mode: 'overview' | 'roster';
    accentHex: string;
    onOpenMedia: (asset: MediaAsset) => void;
}

type BuildFilter = 'All' | StarSaviorUnit['buildStatus'];
type SortKey = 'power' | 'level' | 'name';

const BUILD_STATUS_CLASS: Record<StarSaviorUnit['buildStatus'], string> = {
    Maxed: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
    'In Progress': 'border-sky-500/30 bg-sky-500/15 text-sky-300',
    Planned: 'border-slate-500/30 bg-slate-500/15 text-slate-300',
};

const OFFICIAL_ATTRIBUTES = ['All', 'Sun', 'Moon', 'Star', 'Order', 'Chaos'] as const;
const OFFICIAL_CLASSES = ['All', 'Defender', 'Striker', 'Ranger', 'Caster', 'Assassin', 'Supporter'] as const;

const ATTRIBUTE_PILL_CLASS: Record<string, string> = {
    sun: 'border-rose-400/45 bg-rose-500/20 text-rose-200',
    moon: 'border-sky-400/45 bg-sky-500/20 text-sky-200',
    star: 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200',
    order: 'border-amber-400/45 bg-amber-500/20 text-amber-200',
    chaos: 'border-violet-400/45 bg-violet-500/20 text-violet-200',
};

function getAttributeBadgeClass(attr?: string): string {
    if (!attr) {
        return 'border-white/15 bg-slate-950/80 text-slate-300';
    }
    return ATTRIBUTE_PILL_CLASS[attr.trim().toLowerCase()] ?? 'border-violet-400/40 bg-slate-950/80 text-violet-200';
}

/**
 * StarSavior overview dashboard, Excel-backed Characters grid, and full-screen in-game style character modal.
 */
export function StarSaviorView({ data, mode, accentHex, onOpenMedia }: StarSaviorViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [buildFilter, setBuildFilter] = useState<BuildFilter>('All');
    const [attributeFilter, setAttributeFilter] = useState<string>('All');
    const [classFilter, setClassFilter] = useState<string>('All');
    const [sortBy, setSortBy] = useState<SortKey>('power');
    const [selectedUnitIndex, setSelectedUnitIndex] = useState<number | null>(null);

    const topCombatPower = useMemo(() => {
        let max = 0;
        for (const unit of data.saviors) {
            if ((unit.combatPower ?? 0) > max) {
                max = unit.combatPower ?? 0;
            }
        }
        return max;
    }, [data.saviors]);

    const avgAffection = useMemo(() => {
        const withAffection = data.saviors.filter((unit) => {
            const val = unit.affectionLevel ?? unit.bondLevel;
            return val !== undefined && val > 0;
        });
        if (withAffection.length === 0) {
            return '—';
        }
        const total = withAffection.reduce((acc, unit) => acc + (unit.affectionLevel ?? unit.bondLevel), 0);
        return `Lv. ${(total / withAffection.length).toFixed(1)}`;
    }, [data.saviors]);

    const sortedTopSaviors = useMemo(() => {
        return [...data.saviors]
            .sort((a, b) => (b.combatPower ?? 0) - (a.combatPower ?? 0) || b.level - a.level)
            .slice(0, 5);
    }, [data.saviors]);

    const filteredSaviors = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        const filtered = data.saviors.filter((unit) => {
            const attr = (unit.attribute ?? unit.element ?? '').toLowerCase();
            const matchesStatus = buildFilter === 'All' || unit.buildStatus === buildFilter;
            const matchesAttribute = attributeFilter === 'All' || attr === attributeFilter.toLowerCase();
            const matchesClass = classFilter === 'All' || unit.role.toLowerCase() === classFilter.toLowerCase();
            const matchesQuery =
                query.length === 0 ||
                unit.name.toLowerCase().includes(query) ||
                (unit.title?.toLowerCase().includes(query) ?? false) ||
                unit.role.toLowerCase().includes(query) ||
                attr.includes(query) ||
                (unit.gearSets ?? []).some((set) => set.toLowerCase().includes(query));
            return matchesStatus && matchesAttribute && matchesClass && matchesQuery;
        });

        return filtered.sort((a, b) => {
            if (sortBy === 'level') {
                return b.level - a.level || a.name.localeCompare(b.name);
            }
            if (sortBy === 'name') {
                return a.name.localeCompare(b.name);
            }
            return (b.combatPower ?? -1) - (a.combatPower ?? -1) || b.level - a.level || a.name.localeCompare(b.name);
        });
    }, [data.saviors, searchQuery, buildFilter, attributeFilter, classFilter, sortBy]);

    const modalList = mode === 'roster' ? filteredSaviors : sortedTopSaviors;

    const openModalForUnit = (unit: StarSaviorUnit) => {
        const idx = modalList.findIndex((item) => item.id === unit.id);
        setSelectedUnitIndex(idx >= 0 ? idx : 0);
    };

    if (mode === 'overview') {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard
                        label="Owned Saviors"
                        value={data.saviors.length}
                        subtext={data.excelSource?.loaded ? 'Dari data/starsavior.xlsx' : 'Fallback default'}
                        accentHex={accentHex}
                    />
                    <KpiCard
                        label="Owned Arcana"
                        value={data.arcanas.length}
                        subtext="Break Limit 0★ – 3★"
                        accentHex="#FACC15"
                    />
                    <KpiCard
                        label="Top Combat Power"
                        value={topCombatPower > 0 ? topCombatPower.toLocaleString('en-US') : '—'}
                        accentHex="#A78BFA"
                    />
                    <KpiCard label="Avg Affection" value={avgAffection} accentHex="#FB7185" />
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
                        <h3 className="text-sm font-bold tracking-wide text-white uppercase">Top Saviors</h3>
                        <p className="mt-1 text-xs text-slate-400">Klik karakter untuk membuka detail in-game</p>

                        <ul className="mt-4 space-y-2.5">
                            {sortedTopSaviors.map((unit) => (
                                <li key={unit.id}>
                                    <button
                                        type="button"
                                        onClick={() => openModalForUnit(unit)}
                                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-2.5 text-left transition hover:border-sky-400/45 hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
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
                                                    {unit.title ? `${unit.title} • ` : ''}
                                                    {unit.role} • {unit.rarity}
                                                    {unit.stars !== undefined ? ` ${unit.stars}★` : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                                                {unit.combatPower !== undefined
                                                    ? unit.combatPower.toLocaleString('en-US')
                                                    : unit.level > 0
                                                      ? `Lv. ${unit.level}`
                                                      : '—'}
                                            </p>
                                            <span
                                                className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${BUILD_STATUS_CLASS[unit.buildStatus]}`}
                                            >
                                                {unit.buildStatus}
                                            </span>
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <StarSaviorCharacterModal
                    saviors={modalList}
                    activeIndex={selectedUnitIndex}
                    onChangeIndex={setSelectedUnitIndex}
                    onClose={() => setSelectedUnitIndex(null)}
                    accentHex={accentHex}
                />
            </div>
        );
    }

    const filterStatuses: BuildFilter[] = ['All', 'Maxed', 'In Progress', 'Planned'];

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <select
                            value={sortBy}
                            onChange={(event) => setSortBy(event.target.value as SortKey)}
                            aria-label="Urutkan Savior"
                            className="rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 focus:border-sky-400/60 focus:outline-none"
                        >
                            <option value="power">Sort: Combat Power</option>
                            <option value="level">Sort: Level</option>
                            <option value="name">Sort: Name</option>
                        </select>

                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Cari Savior, title, class, attribute, gear set..."
                            aria-label="Cari Savior, title, class, attribute, atau gear set"
                            className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none sm:w-64"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2.5 border-t border-white/5 pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter Attribute">
                        <span className="mr-1 font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            Attribute:
                        </span>
                        {OFFICIAL_ATTRIBUTES.map((attr) => {
                            const active = attributeFilter === attr;
                            const activeCls =
                                attr === 'All'
                                    ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                                    : getAttributeBadgeClass(attr);
                            return (
                                <button
                                    key={attr}
                                    type="button"
                                    onClick={() => setAttributeFilter(attr)}
                                    className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                        active
                                            ? activeCls
                                            : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                    }`}
                                >
                                    {attr}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter Class">
                        <span className="mr-1 font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            Class:
                        </span>
                        {OFFICIAL_CLASSES.map((cls) => {
                            const active = classFilter === cls;
                            return (
                                <button
                                    key={cls}
                                    type="button"
                                    onClick={() => setClassFilter(cls)}
                                    className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                        active
                                            ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                                            : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                    }`}
                                >
                                    {cls}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {data.excelSource && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2 text-[11px] text-slate-400">
                    <span>
                        Sumber data: <span className="font-mono text-slate-200">{data.excelSource.path}</span> (sheet{' '}
                        <span className="font-mono text-sky-300">Characters</span>)
                    </span>
                    <span className="font-mono tabular-nums">
                        {data.excelSource.loaded
                            ? `${data.saviors.length} Characters • Loaded ${data.excelSource.loadedAt ?? ''}`
                            : 'Fallback hardcoded (file Excel belum ditemukan)'}
                    </span>
                </div>
            )}

            {filteredSaviors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada Savior yang cocok dengan filter pencarian.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredSaviors.map((unit) => {
                        const levelPercent = unit.maxLevel > 0 ? (unit.level / unit.maxLevel) * 100 : 0;
                        const goldStars = unit.stars ?? 0;
                        const equippedCount = unit.gear ? unit.gear.filter((g) => g.equipped).length : 0;
                        const filledSkills = unit.skills ? unit.skills.filter((s) => s.level !== undefined).length : 0;

                        return (
                            <article
                                key={unit.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur-md transition hover:border-sky-400/45"
                            >
                                <button
                                    type="button"
                                    onClick={() => openModalForUnit(unit)}
                                    className="relative h-52 w-full overflow-hidden bg-slate-950 text-left focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                >
                                    {unit.backImageUrl && (
                                        <MediaImage
                                            src={unit.backImageUrl}
                                            alt={`${unit.name} backdrop`}
                                            lazy
                                            fallbackLabel={unit.name}
                                            fallbackAccentHex={accentHex}
                                            className="h-full w-full object-cover opacity-45 transition duration-300 group-hover:scale-105"
                                        />
                                    )}
                                    <MediaImage
                                        src={unit.standImageUrl}
                                        alt={`${unit.name} artwork`}
                                        lazy
                                        fallbackLabel={unit.name}
                                        fallbackAccentHex={accentHex}
                                        className="absolute inset-0 h-full w-full object-contain pt-2 transition duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40" />

                                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                                        <span className="rounded border border-amber-400/40 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                                            {unit.rarity}
                                        </span>
                                        {(unit.attribute ?? unit.element) && (
                                            <span
                                                className={`rounded border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${getAttributeBadgeClass(unit.attribute ?? unit.element)}`}
                                            >
                                                {unit.attribute ?? unit.element}
                                            </span>
                                        )}
                                        <span className="rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                                            {unit.role}
                                        </span>
                                    </div>

                                    <span
                                        className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${BUILD_STATUS_CLASS[unit.buildStatus]}`}
                                    >
                                        {unit.buildStatus}
                                    </span>

                                    <div className="absolute right-3 bottom-2.5 left-3 flex items-end justify-between">
                                        <div className="flex items-center gap-1.5">
                                            {unit.stars !== undefined && (
                                                <span className="rounded bg-slate-950/80 px-1.5 py-0.5 text-xs">
                                                    {[1, 2, 3].map((star) => (
                                                        <span
                                                            key={star}
                                                            className={
                                                                star <= goldStars ? 'text-amber-400' : 'text-slate-700'
                                                            }
                                                        >
                                                            ★
                                                        </span>
                                                    ))}
                                                </span>
                                            )}
                                            {unit.stellarSigil !== undefined && unit.stellarSigil > 0 && (
                                                <span className="rounded border border-violet-400/40 bg-violet-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet-200">
                                                    ✦ {unit.stellarSigil}
                                                </span>
                                            )}
                                        </div>

                                        <span className="rounded-lg border border-white/15 bg-slate-950/85 px-2 py-0.5 font-mono text-xs font-bold text-white tabular-nums">
                                            {unit.combatPower !== undefined
                                                ? unit.combatPower.toLocaleString('en-US')
                                                : '—'}
                                        </span>
                                    </div>
                                </button>

                                <div className="flex flex-1 flex-col justify-between space-y-3.5 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <MediaImage
                                                src={unit.thumbnailUrl}
                                                alt={`${unit.name} avatar`}
                                                lazy
                                                fallbackLabel={unit.name}
                                                fallbackAccentHex={accentHex}
                                                className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover"
                                            />
                                            <div className="min-w-0">
                                                {unit.title && (
                                                    <p className="truncate font-mono text-[10px] font-semibold text-sky-300">
                                                        {unit.title}
                                                    </p>
                                                )}
                                                <h3 className="truncate text-base font-bold text-white">{unit.name}</h3>
                                                <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                                                    {equippedCount}/6 Gear • {filledSkills}/4 Skills
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => openModalForUnit(unit)}
                                            className="shrink-0 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                        >
                                            View Details
                                        </button>
                                    </div>

                                    {unit.gearSets && unit.gearSets.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5" aria-label="Active gear sets">
                                            {unit.gearSets.map((setName, idx) => (
                                                <span
                                                    key={`${unit.id}-set-${idx}`}
                                                    className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200"
                                                >
                                                    <span aria-hidden="true">✦</span>
                                                    {setName}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <ProgressBar
                                        value={levelPercent}
                                        label={
                                            unit.level > 0
                                                ? `Level ${unit.level} / ${unit.maxLevel}`
                                                : `Level — / ${unit.maxLevel}`
                                        }
                                        accentHex={accentHex}
                                        size="sm"
                                    />
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <StarSaviorCharacterModal
                saviors={modalList}
                activeIndex={selectedUnitIndex}
                onChangeIndex={setSelectedUnitIndex}
                onClose={() => setSelectedUnitIndex(null)}
                accentHex={accentHex}
            />
        </div>
    );
}
