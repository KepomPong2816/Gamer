import { useMemo, useState } from 'react';
import type { StarSaviorArcana, StarSaviorExcelMeta } from '../../../types/game';
import { MediaImage } from '../../common/MediaImage';

interface StarSaviorArcanaTabProps {
    arcanas: StarSaviorArcana[];
    accentHex: string;
    excelSource?: StarSaviorExcelMeta;
}

type BreakFilter = 'All' | 0 | 1 | 2 | 3;

/**
 * Displays owned StarSavior Arcana cards with image, level, and 0–3 star Break Limit filter.
 */
export function StarSaviorArcanaTab({ arcanas, accentHex, excelSource }: StarSaviorArcanaTabProps) {
    const [breakFilter, setBreakFilter] = useState<BreakFilter>('All');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredArcanas = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return arcanas.filter((item) => {
            const matchesBreak = breakFilter === 'All' || item.breakLimit === breakFilter;
            const matchesQuery =
                query.length === 0 ||
                item.name.toLowerCase().includes(query) ||
                (item.notes?.toLowerCase().includes(query) ?? false);
            return matchesBreak && matchesQuery;
        });
    }, [arcanas, breakFilter, searchQuery]);

    const filterOptions: { key: BreakFilter; label: string }[] = [
        { key: 'All', label: 'All' },
        { key: 3, label: '3★ MLB' },
        { key: 2, label: '2★' },
        { key: 1, label: '1★' },
        { key: 0, label: '0★' },
    ];

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter Arcana break limit">
                    {filterOptions.map((option) => {
                        const active = breakFilter === option.key;
                        return (
                            <button
                                key={String(option.key)}
                                type="button"
                                onClick={() => setBreakFilter(option.key)}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                    active
                                        ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                                        : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                }`}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>

                <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari nama Arcana..."
                    aria-label="Cari nama Arcana"
                    className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400/60 focus:outline-none sm:w-64"
                />
            </div>

            {excelSource && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2 text-[11px] text-slate-400">
                    <span>
                        Sumber data: <span className="font-mono text-slate-200">{excelSource.path}</span> (sheet{' '}
                        <span className="font-mono text-sky-300">Arcana</span>)
                    </span>
                    <span className="font-mono tabular-nums">
                        {excelSource.loaded
                            ? `${arcanas.length} Arcana • Loaded ${excelSource.loadedAt ?? ''}`
                            : 'Workbook belum ditemukan'}
                    </span>
                </div>
            )}

            {filteredArcanas.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
                    {arcanas.length === 0
                        ? 'Belum ada Arcana tercatat. Tambahkan baris pada sheet Arcana di data/starsavior.xlsx.'
                        : 'Tidak ada Arcana yang cocok dengan filter pencarian.'}
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {filteredArcanas.map((arcana) => (
                        <article
                            key={arcana.id}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur-md transition hover:border-amber-400/45"
                        >
                            <div className="relative aspect-[3/4] overflow-hidden bg-slate-950">
                                <MediaImage
                                    src={arcana.imageUrl ?? ''}
                                    alt={arcana.name}
                                    lazy
                                    fallbackLabel={arcana.name}
                                    fallbackAccentHex={arcana.breakLimit >= 3 ? '#FACC15' : accentHex}
                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/30" />

                                <span className="absolute top-2.5 right-2.5 rounded-lg border border-white/15 bg-slate-950/85 px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums backdrop-blur-sm">
                                    {arcana.level !== undefined ? `Lv. ${arcana.level}` : 'Lv. —'}
                                </span>

                                <div
                                    className="absolute bottom-2.5 left-2.5 flex items-center gap-0.5 rounded-full border border-white/15 bg-slate-950/85 px-2.5 py-0.5 text-sm backdrop-blur-sm"
                                    aria-label={`Break Limit ${arcana.breakLimit} dari 3 bintang`}
                                >
                                    {[1, 2, 3].map((star) => (
                                        <span
                                            key={star}
                                            className={star <= arcana.breakLimit ? 'text-amber-400' : 'text-slate-700'}
                                        >
                                            ★
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-1.5 p-3.5">
                                <h3 className="line-clamp-2 text-sm font-bold text-white">{arcana.name}</h3>
                                {arcana.notes && (
                                    <p className="line-clamp-2 text-[11px] leading-snug text-slate-400">
                                        {arcana.notes}
                                    </p>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
