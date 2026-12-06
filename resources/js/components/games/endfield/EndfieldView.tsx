import { useMemo, useState } from 'react';
import type { EndfieldData, EndfieldOperator, MediaAsset } from '../../../types/game';
import { KpiCard } from '../../common/KpiCard';
import { MediaImage } from '../../common/MediaImage';
import { ProgressBar } from '../../common/ProgressBar';

interface EndfieldViewProps {
    data: EndfieldData;
    mode: 'overview' | 'roster';
    accentHex: string;
    onOpenMedia: (asset: MediaAsset) => void;
}

const ELEMENT_BADGE_MAP: Record<string, string> = {
    Heat: 'border-orange-500/35 bg-orange-500/15 text-orange-300',
    Pulse: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
    Cryo: 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300',
    Nature: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    Physical: 'border-slate-400/35 bg-slate-500/15 text-slate-200',
};

function parsePercentFromText(text: string): number {
    const match = /(\d{1,3})\s*%/.exec(text);
    if (match) {
        return Math.min(100, Number(match[1]));
    }
    return 80;
}

function parsePowerRatio(powerOutput: string): number {
    const nums = powerOutput.replaceAll(',', '').match(/\d+/g);
    if (!nums || nums.length < 2) {
        return 90;
    }
    const current = Number(nums[0]);
    const max = Number(nums[1]);
    if (!max) {
        return 0;
    }
    return Math.min(100, Math.round((current / max) * 100));
}

/**
 * Arknights: Endfield AIC Factory & Talos-II overview plus filterable Operator roster.
 */
export function EndfieldView({ data, mode, accentHex, onOpenMedia }: EndfieldViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [elementFilter, setElementFilter] = useState('All');
    const [roleFilter, setRoleFilter] = useState('All');

    const elements = useMemo(
        () => ['All', ...Array.from(new Set(data.operators.map((op) => op.element)))],
        [data.operators],
    );

    const roles = useMemo(() => ['All', ...Array.from(new Set(data.operators.map((op) => op.role)))], [data.operators]);

    const filteredOperators = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return data.operators.filter((op) => {
            const matchesElement = elementFilter === 'All' || op.element === elementFilter;
            const matchesRole = roleFilter === 'All' || op.role === roleFilter;
            const matchesQuery =
                query.length === 0 ||
                op.name.toLowerCase().includes(query) ||
                op.role.toLowerCase().includes(query) ||
                op.element.toLowerCase().includes(query);
            return matchesElement && matchesRole && matchesQuery;
        });
    }, [data.operators, searchQuery, elementFilter, roleFilter]);

    const inspectOperator = (op: EndfieldOperator) => {
        onOpenMedia({
            id: `endfield-op-${op.id}`,
            title: `${op.name} — ${op.role} (${op.element})`,
            category: 'image',
            url: op.artworkUrl,
            caption: `${op.rarity}★ • ${op.eliteStage} • Level ${op.level}`,
        });
    };

    if (mode === 'overview') {
        const explorationPercent = parsePercentFromText(data.regionExploration);
        const powerPercent = parsePowerRatio(data.powerOutput);

        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard label="Endministrator" value={`Lv. ${data.endministratorLevel}`} accentHex={accentHex} />
                    <KpiCard
                        label="Region Survey"
                        value={`${explorationPercent}%`}
                        subtext={data.regionExploration}
                        accentHex={accentHex}
                    />
                    <KpiCard label="AIC Factory" value={data.aicFactoryStatus} accentHex="#E2E8F0" />
                    <KpiCard label="Power Output" value={data.powerOutput} accentHex="#10B981" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md">
                        <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                            AIC Automated Industry Grid
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                            Kapasitas jaringan energi dan eksplorasi wilayah Talos-II
                        </p>

                        <div className="mt-5 space-y-5">
                            <ProgressBar
                                value={powerPercent}
                                label={`Grid Capacity (${data.powerOutput})`}
                                accentHex="#EAB308"
                                size="lg"
                            />
                            <ProgressBar
                                value={explorationPercent}
                                label={`Region Exploration (${data.regionExploration})`}
                                accentHex="#38BDF8"
                                size="lg"
                            />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                                    Squad Breakdown
                                </h3>
                                <p className="mt-1 text-xs text-slate-400">
                                    {data.operators.length} Operator aktif dalam ekspedisi Talos-II
                                </p>
                            </div>
                            <span className="rounded border border-yellow-500/30 bg-yellow-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-yellow-300 tabular-nums">
                                {data.operators.filter((op) => op.eliteStage.startsWith('E2')).length} E2 Ready
                            </span>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                            {data.operators.slice(0, 6).map((op) => (
                                <button
                                    key={op.id}
                                    type="button"
                                    onClick={() => inspectOperator(op)}
                                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-slate-950/65 p-2 text-left transition hover:border-yellow-400/40 focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:outline-none"
                                >
                                    <MediaImage
                                        src={op.avatarUrl}
                                        alt={op.name}
                                        lazy
                                        fallbackLabel={op.name}
                                        fallbackAccentHex={accentHex}
                                        className="h-9 w-9 shrink-0 rounded-lg object-cover"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold text-white">{op.name}</p>
                                        <p className="truncate font-mono text-[10px] text-slate-400 tabular-nums">
                                            {op.eliteStage}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const hasActiveFilters = searchQuery.trim().length > 0 || elementFilter !== 'All' || roleFilter !== 'All';

    return (
        <div className="space-y-5">
            <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div
                        className="flex flex-wrap items-center gap-2"
                        role="group"
                        aria-label="Filter operator element"
                    >
                        <span className="font-mono text-[11px] text-slate-400 uppercase">Element:</span>
                        {elements.map((el) => {
                            const active = elementFilter === el;
                            return (
                                <button
                                    key={el}
                                    type="button"
                                    onClick={() => setElementFilter(el)}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:outline-none ${
                                        active
                                            ? 'border-yellow-400/50 bg-yellow-500/20 text-yellow-200'
                                            : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                    }`}
                                >
                                    {el}
                                </button>
                            );
                        })}
                    </div>

                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Cari Operator, role, elemen..."
                        aria-label="Cari Operator, role, atau elemen"
                        className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-yellow-400/60 focus:outline-none sm:w-64"
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter operator role">
                        <span className="font-mono text-[11px] text-slate-400 uppercase">Role:</span>
                        {roles.map((role) => {
                            const active = roleFilter === role;
                            return (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setRoleFilter(role)}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:outline-none ${
                                        active
                                            ? 'border-white/30 bg-slate-800 text-white'
                                            : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                    }`}
                                >
                                    {role}
                                </button>
                            );
                        })}
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setElementFilter('All');
                                setRoleFilter('All');
                            }}
                            className="text-xs font-medium text-yellow-300 hover:text-yellow-200 focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:outline-none"
                        >
                            Reset Filter
                        </button>
                    )}
                </div>
            </div>

            {filteredOperators.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada Operator yang cocok dengan filter saat ini.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredOperators.map((op) => {
                        const elementBadge =
                            ELEMENT_BADGE_MAP[op.element] ?? 'border-white/15 bg-white/5 text-slate-200';
                        return (
                            <article
                                key={op.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur-md transition hover:border-yellow-400/40"
                            >
                                <div className="relative h-52 overflow-hidden bg-slate-950">
                                    <MediaImage
                                        src={op.artworkUrl}
                                        alt={`${op.name} artwork`}
                                        lazy
                                        fallbackLabel={op.name}
                                        fallbackAccentHex={accentHex}
                                        className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/15 to-transparent" />

                                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                        <span
                                            className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${elementBadge}`}
                                        >
                                            {op.element}
                                        </span>
                                        <span className="rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                                            {op.role}
                                        </span>
                                    </div>

                                    <span className="absolute top-3 right-3 rounded border border-yellow-400/40 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-yellow-300 tabular-nums">
                                        {op.rarity}★
                                    </span>
                                </div>

                                <div className="flex flex-1 items-center justify-between gap-3 p-4">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <MediaImage
                                            src={op.avatarUrl}
                                            alt={`${op.name} avatar`}
                                            lazy
                                            fallbackLabel={op.name}
                                            fallbackAccentHex={accentHex}
                                            className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover"
                                        />
                                        <div className="min-w-0">
                                            <h3 className="truncate text-base font-bold text-white">{op.name}</h3>
                                            <p className="font-mono text-xs text-slate-400 tabular-nums">
                                                {op.eliteStage}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => inspectOperator(op)}
                                        className="shrink-0 rounded-lg border border-white/15 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-yellow-400/50 hover:text-white focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:outline-none"
                                    >
                                        Inspect
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
