import { useMemo, useState } from 'react';
import type { MediaAsset, WarThunderData, WarThunderVehicle } from '../../../types/game';
import { KpiCard } from '../../common/KpiCard';
import { MediaImage } from '../../common/MediaImage';
import { ProgressBar } from '../../common/ProgressBar';

interface WarThunderViewProps {
    data: WarThunderData;
    mode: 'overview' | 'roster';
    accentHex: string;
    onOpenMedia: (asset: MediaAsset) => void;
}

type BranchFilter = 'All' | WarThunderVehicle['branch'];
type SpadedFilter = 'All' | 'Spaded' | 'Researching';

/**
 * War Thunder Marshal KPIs, Nation/Branch tech tree research progress, and Vehicle BR lineup.
 */
export function WarThunderView({ data, mode, accentHex, onOpenMedia }: WarThunderViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [branchFilter, setBranchFilter] = useState<BranchFilter>('All');
    const [spadedFilter, setSpadedFilter] = useState<SpadedFilter>('All');

    const spadedCount = useMemo(
        () => data.featuredVehicles.filter((vehicle) => vehicle.spaded).length,
        [data.featuredVehicles],
    );

    const filteredVehicles = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return data.featuredVehicles.filter((vehicle) => {
            const matchesBranch = branchFilter === 'All' || vehicle.branch === branchFilter;
            const matchesSpaded =
                spadedFilter === 'All' ||
                (spadedFilter === 'Spaded' && vehicle.spaded) ||
                (spadedFilter === 'Researching' && !vehicle.spaded);
            const matchesQuery =
                query.length === 0 ||
                vehicle.name.toLowerCase().includes(query) ||
                vehicle.nation.toLowerCase().includes(query) ||
                vehicle.battleRating.toLowerCase().includes(query);
            return matchesBranch && matchesSpaded && matchesQuery;
        });
    }, [data.featuredVehicles, searchQuery, branchFilter, spadedFilter]);

    const inspectVehicle = (vehicle: WarThunderVehicle) => {
        onOpenMedia({
            id: `wt-vehicle-${vehicle.id}`,
            title: `${vehicle.name} (BR ${vehicle.battleRating})`,
            category: 'image',
            url: vehicle.imageUrl,
            caption: `${vehicle.nation} • ${vehicle.branch} • ${vehicle.rank} — ${vehicle.notes}`,
        });
    };

    if (mode === 'overview') {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard label="Marshal Level" value={`Lv. ${data.marshalLevel}`} accentHex={accentHex} />
                    <KpiCard label="Preferred Mode" value={data.preferredMode} accentHex="#D97706" />
                    <KpiCard label="Silver Lions" value={data.silverLionsBalance} accentHex="#FACC15" />
                    <KpiCard
                        label="Spaded Lineup"
                        value={`${spadedCount} / ${data.featuredVehicles.length}`}
                        subtext="Featured combat vehicles"
                        accentHex="#10B981"
                    />
                </div>

                <div className="space-y-3">
                    <div>
                        <h3 className="text-base font-bold text-white">Nation & Branch Research Progress</h3>
                        <p className="text-xs text-slate-400">Progres riset kendaraan lintas cabang tempur</p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {data.branches.map((branch) => {
                            const percent =
                                branch.totalCount > 0
                                    ? Math.round((branch.researchedCount / branch.totalCount) * 100)
                                    : 0;

                            return (
                                <div
                                    key={`${branch.branch}-${branch.nation}`}
                                    className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md"
                                >
                                    <div className="mb-4 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <MediaImage
                                                src={branch.nationFlagUrl}
                                                alt={`${branch.nation} flag`}
                                                lazy
                                                fallbackLabel={branch.nation}
                                                fallbackAccentHex={accentHex}
                                                className="h-6 w-9 rounded border border-white/15 object-cover"
                                            />
                                            <div>
                                                <h4 className="text-sm font-bold text-white">{branch.branch}</h4>
                                                <p className="text-xs text-slate-400">{branch.nation}</p>
                                            </div>
                                        </div>

                                        <span className="rounded-lg border border-red-500/30 bg-red-500/15 px-2.5 py-1 font-mono text-xs font-bold text-red-300 tabular-nums">
                                            Top BR {branch.highestBr}
                                        </span>
                                    </div>

                                    <ProgressBar
                                        value={percent}
                                        label={`${branch.researchedCount} / ${branch.totalCount} Vehicles Researched`}
                                        accentHex={accentHex}
                                        size="md"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    const branchOptions: BranchFilter[] = ['All', 'Aviation', 'Ground', 'Naval', 'Helicopters'];
    const spadedOptions: SpadedFilter[] = ['All', 'Spaded', 'Researching'];

    return (
        <div className="space-y-5">
            <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter vehicle branch">
                        {branchOptions.map((branch) => {
                            const active = branchFilter === branch;
                            return (
                                <button
                                    key={branch}
                                    type="button"
                                    onClick={() => setBranchFilter(branch)}
                                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none ${
                                        active
                                            ? 'border-red-400/50 bg-red-500/20 text-red-200'
                                            : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                    }`}
                                >
                                    {branch}
                                </button>
                            );
                        })}
                    </div>

                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Cari kendaraan, nation, BR..."
                        aria-label="Cari kendaraan, nation, atau Battle Rating"
                        className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-red-400/60 focus:outline-none sm:w-64"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                    <span className="font-mono text-[11px] text-slate-400 uppercase">Modification:</span>
                    {spadedOptions.map((option) => {
                        const active = spadedFilter === option;
                        return (
                            <button
                                key={option}
                                type="button"
                                onClick={() => setSpadedFilter(option)}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none ${
                                    active
                                        ? 'border-white/30 bg-slate-800 text-white'
                                        : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                }`}
                            >
                                {option}
                            </button>
                        );
                    })}
                </div>
            </div>

            {filteredVehicles.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada kendaraan yang cocok dengan filter cabang atau pencarian.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredVehicles.map((vehicle) => (
                        <article
                            key={vehicle.id}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur-md transition hover:border-red-400/40"
                        >
                            <div className="relative aspect-video overflow-hidden bg-slate-950">
                                <MediaImage
                                    src={vehicle.imageUrl}
                                    alt={vehicle.name}
                                    lazy
                                    fallbackLabel={vehicle.name}
                                    fallbackAccentHex={accentHex}
                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/35" />

                                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                    <span className="rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                                        {vehicle.branch}
                                    </span>
                                    <span className="rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                                        {vehicle.nation}
                                    </span>
                                </div>

                                <span className="absolute top-3 right-3 rounded border border-red-500/40 bg-slate-950/85 px-2 py-0.5 font-mono text-xs font-bold text-red-300 tabular-nums">
                                    BR {vehicle.battleRating}
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <h3 className="text-base font-bold text-white">{vehicle.name}</h3>
                                            <p className="font-mono text-xs text-slate-400">{vehicle.rank}</p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                                                vehicle.spaded
                                                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                                    : 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                                            }`}
                                        >
                                            {vehicle.spaded ? 'Spaded' : 'Researching'}
                                        </span>
                                    </div>
                                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                                        {vehicle.notes}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => inspectVehicle(vehicle)}
                                    className="w-full rounded-lg border border-white/15 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-red-400/50 hover:text-white focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none"
                                >
                                    Inspect Vehicle
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
