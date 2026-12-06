import type { ReactNode } from 'react';

interface KpiCardProps {
    label: string;
    value: string | number;
    subtext?: string;
    accentHex?: string;
    icon?: ReactNode;
}

/**
 * Compact dark glass KPI metric card with tabular numbers and subtle accent bar.
 */
export function KpiCard({ label, value, subtext, accentHex = '#38BDF8', icon }: KpiCardProps) {
    return (
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md transition hover:border-white/20">
            <span
                className="absolute inset-x-0 top-0 h-0.5 opacity-85"
                style={{ backgroundColor: accentHex }}
                aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">{label}</p>
                    <p className="mt-1.5 text-2xl font-bold tracking-tight text-white tabular-nums">{value}</p>
                    {subtext && <p className="mt-1 truncate text-xs text-slate-400">{subtext}</p>}
                </div>
                {icon && (
                    <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-950/70"
                        style={{ color: accentHex }}
                    >
                        {icon}
                    </div>
                )}
            </div>
        </div>
    );
}
