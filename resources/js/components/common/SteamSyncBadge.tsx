import type { SteamSyncStatus } from '../../types/game';

interface SteamSyncBadgeProps {
    status: SteamSyncStatus;
    syncedAt?: string;
    message?: string;
}

const STATUS_CONFIG: Record<SteamSyncStatus, { label: string; badgeClass: string; dotClass: string }> = {
    synced: {
        label: 'Steam Synced',
        badgeClass: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
        dotClass: 'bg-emerald-400',
    },
    partial: {
        label: 'Partial Sync',
        badgeClass: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
        dotClass: 'bg-amber-400',
    },
    fallback: {
        label: 'Offline Fallback',
        badgeClass: 'border-orange-500/30 bg-orange-500/15 text-orange-300',
        dotClass: 'bg-orange-400',
    },
    disabled: {
        label: 'Sync Disabled',
        badgeClass: 'border-white/15 bg-slate-800/80 text-slate-300',
        dotClass: 'bg-slate-400',
    },
};

/**
 * Compact status indicator showing Steam Web API synchronization state.
 */
export function SteamSyncBadge({ status, syncedAt, message }: SteamSyncBadgeProps) {
    const config = STATUS_CONFIG[status];
    const tooltip = message ?? (syncedAt ? `Synced at ${syncedAt}` : undefined);

    return (
        <span
            title={tooltip}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${config.badgeClass}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} aria-hidden="true" />
            <span>{config.label}</span>
        </span>
    );
}
