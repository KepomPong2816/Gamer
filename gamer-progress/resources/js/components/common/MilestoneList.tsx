import { useMemo, useState } from 'react';
import type { Milestone } from '../../types/game';

interface MilestoneListProps {
    milestones: Milestone[];
    accentHex?: string;
}

type MilestoneFilter = 'all' | 'completed' | 'pending';

/**
 * Client-side filterable milestone list supporting All, Completed, and Pending views.
 */
export function MilestoneList({ milestones, accentHex = '#38BDF8' }: MilestoneListProps) {
    const [filter, setFilter] = useState<MilestoneFilter>('all');

    const counts = useMemo(() => {
        const completed = milestones.filter((item) => item.completed).length;
        return {
            all: milestones.length,
            completed,
            pending: milestones.length - completed,
        };
    }, [milestones]);

    const filteredMilestones = useMemo(() => {
        if (filter === 'completed') {
            return milestones.filter((item) => item.completed);
        }
        if (filter === 'pending') {
            return milestones.filter((item) => !item.completed);
        }
        return milestones;
    }, [milestones, filter]);

    const filterOptions: { key: MilestoneFilter; label: string; count: number }[] = [
        { key: 'all', label: 'Semua', count: counts.all },
        { key: 'completed', label: 'Selesai', count: counts.completed },
        { key: 'pending', label: 'Sedang Dikerjakan', count: counts.pending },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter milestone">
                    {filterOptions.map((option) => {
                        const active = filter === option.key;
                        return (
                            <button
                                key={option.key}
                                type="button"
                                onClick={() => setFilter(option.key)}
                                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                    active
                                        ? 'border-white/25 bg-slate-800 text-white'
                                        : 'border-white/10 bg-slate-900/60 text-slate-400 hover:border-white/20 hover:text-slate-200'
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
                                <span>{option.label}</span>
                                <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                                    {option.count}
                                </span>
                            </button>
                        );
                    })}
                </div>
                <p className="font-mono text-xs text-slate-400 tabular-nums">
                    {counts.completed} / {counts.all} Completed
                </p>
            </div>

            {filteredMilestones.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada milestone pada kategori filter ini.
                </div>
            ) : (
                <ul className="space-y-3">
                    {filteredMilestones.map((item) => (
                        <li
                            key={item.id}
                            className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md transition hover:border-white/20 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                                        item.completed
                                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                            : 'border-white/15 bg-slate-800 text-slate-400'
                                    }`}
                                    aria-hidden="true"
                                >
                                    {item.completed ? '✓' : '•'}
                                </span>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                                        <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                                            {item.category}
                                        </span>
                                    </div>
                                    <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
                                        {item.progressText}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 self-end sm:self-center">
                                {item.completedAt && (
                                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                                        {item.completedAt}
                                    </span>
                                )}
                                <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                        item.completed
                                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                            : 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                                    }`}
                                >
                                    {item.completed ? 'Completed' : 'In Progress'}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
