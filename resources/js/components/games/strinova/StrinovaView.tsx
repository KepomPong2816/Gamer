import { useMemo, useState } from 'react';
import type { StrinovaAgent, StrinovaData, StrinovaFaction, StrinovaRole } from '../../../types/game';
import { KpiCard } from '../../common/KpiCard';
import { MediaImage } from '../../common/MediaImage';
import { ProgressBar } from '../../common/ProgressBar';
import { FACTION_META, ROLE_BADGE_CLASS, StrinovaAgentModal } from './StrinovaAgentModal';

interface StrinovaViewProps {
    data: StrinovaData;
    mode: 'overview' | 'roster';
    accentHex: string;
}

const FACTIONS: StrinovaFaction[] = ['P.U.S', 'The Scissors', 'Urbino'];
const FACTION_FILTERS: ('All' | StrinovaFaction)[] = ['All', ...FACTIONS];
const ROLE_FILTERS: ('All' | StrinovaRole)[] = ['All', 'Duelist', 'Vanguard', 'Controller', 'Sentinel', 'Support'];

/**
 * Strinova tactical overview, faction breakdown, main agents spotlight, and filterable 24-agent roster.
 */
export function StrinovaView({ data, mode, accentHex }: StrinovaViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [factionFilter, setFactionFilter] = useState<'All' | StrinovaFaction>('All');
    const [roleFilter, setRoleFilter] = useState<'All' | StrinovaRole>('All');
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    const factionBreakdown = useMemo(() => {
        return FACTIONS.map((faction) => {
            const members = data.agents.filter((agent) => agent.faction === faction);
            const unlocked = members.filter((agent) => agent.unlocked).length;
            const mains = members.filter((agent) => agent.isMain).length;
            return {
                faction,
                total: members.length,
                unlocked,
                mains,
                sharePercent: data.agents.length > 0 ? Math.round((members.length / data.agents.length) * 100) : 0,
                unlockPercent: members.length > 0 ? Math.round((unlocked / members.length) * 100) : 0,
                meta: FACTION_META[faction],
            };
        });
    }, [data.agents]);

    const mainAgents = useMemo(() => {
        const flagged = data.agents.filter((agent) => agent.isMain);
        if (flagged.length > 0) {
            return flagged;
        }
        return data.agents.slice(0, 4);
    }, [data.agents]);

    const filteredAgents = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return data.agents.filter((agent) => {
            const matchesFaction = factionFilter === 'All' || agent.faction === factionFilter;
            const matchesRole = roleFilter === 'All' || agent.role === roleFilter;
            const matchesQuery =
                query.length === 0 ||
                agent.name.toLowerCase().includes(query) ||
                agent.primaryWeapon.toLowerCase().includes(query) ||
                agent.weaponClass.toLowerCase().includes(query) ||
                agent.faction.toLowerCase().includes(query) ||
                agent.role.toLowerCase().includes(query);
            return matchesFaction && matchesRole && matchesQuery;
        });
    }, [data.agents, factionFilter, roleFilter, searchQuery]);

    const modalAgents = mode === 'roster' ? filteredAgents : mainAgents;

    const openAgentModal = (agent: StrinovaAgent) => {
        const index = modalAgents.findIndex((item) => item.id === agent.id);
        setSelectedIndex(index >= 0 ? index : 0);
    };

    if (mode === 'overview') {
        const unlockPercent = data.totalAgents > 0 ? Math.round((data.unlockedCount / data.totalAgents) * 100) : 0;

        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard
                        label="Agents Unlocked"
                        value={`${data.unlockedCount}/${data.totalAgents}`}
                        subtext={`${unlockPercent}% Superstring roster`}
                        accentHex={accentHex}
                    />
                    <KpiCard
                        label="Ranked Tier"
                        value={data.rankedTier}
                        subtext="Competitive standing"
                        accentHex="#38BDF8"
                    />
                    <KpiCard
                        label="Account Level"
                        value={`Lv. ${data.accountLevel}`}
                        subtext={`Favorite: ${data.favoriteFaction}`}
                        accentHex="#FBBF24"
                    />
                    <KpiCard
                        label="Preferred Mode"
                        value={data.preferredMode}
                        subtext="Primary queue"
                        accentHex="#FB7185"
                    />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md lg:col-span-2">
                        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                            <div>
                                <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                                    Faction Breakdown
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-400">
                                    Distribusi {data.agents.length} agen across 3 factions
                                </p>
                            </div>
                            <span className="rounded-lg border border-pink-400/35 bg-pink-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-pink-200 tabular-nums">
                                {data.favoriteFaction}
                            </span>
                        </div>

                        <div className="mt-4 space-y-4">
                            {factionBreakdown.map((item) => (
                                <div
                                    key={item.faction}
                                    className="rounded-xl border border-white/10 bg-slate-950/65 p-3.5"
                                >
                                    <div className="mb-2.5 flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${item.meta.badgeClass}`}
                                            >
                                                {item.faction}
                                            </span>
                                            {item.mains > 0 && (
                                                <span className="font-mono text-[10px] text-pink-300 tabular-nums">
                                                    ★ {item.mains} Main
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-mono text-xs font-bold text-white tabular-nums">
                                            {item.unlocked}/{item.total}
                                        </span>
                                    </div>
                                    <ProgressBar
                                        value={item.unlockPercent}
                                        label={`${item.meta.tagline} (${item.sharePercent}% of roster)`}
                                        accentHex={item.meta.accentHex}
                                        size="sm"
                                    />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md lg:col-span-3">
                        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                            <div>
                                <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                                    Main Agents Spotlight
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-400">
                                    Klik agen untuk membuka inspeksi artwork & skill kit lengkap
                                </p>
                            </div>
                            <span className="rounded-lg border border-white/10 bg-slate-950/80 px-2.5 py-1 font-mono text-xs text-slate-300 tabular-nums">
                                {mainAgents.length} Featured
                            </span>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            {mainAgents.map((agent) => {
                                const factionMeta = FACTION_META[agent.faction];
                                const roleBadge = ROLE_BADGE_CLASS[agent.role];
                                return (
                                    <button
                                        key={agent.id}
                                        type="button"
                                        onClick={() => openAgentModal(agent)}
                                        className={`group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-950/70 text-left transition ${factionMeta.borderClass} focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none`}
                                    >
                                        <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                                            <MediaImage
                                                src={agent.portraitUrl || agent.avatarUrl}
                                                alt={`${agent.name} portrait`}
                                                lazy
                                                fallbackLabel={agent.name}
                                                fallbackAccentHex={factionMeta.accentHex}
                                                className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                                            <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                                                <span
                                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${factionMeta.badgeClass}`}
                                                >
                                                    {agent.faction}
                                                </span>
                                                <span
                                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${roleBadge}`}
                                                >
                                                    {agent.role}
                                                </span>
                                            </div>

                                            <span className="absolute top-2.5 right-2.5 rounded-full border border-pink-400/50 bg-pink-500/25 px-2 py-0.5 text-[10px] font-bold text-pink-100 backdrop-blur-sm">
                                                ★ Main
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 p-3.5">
                                            <div className="min-w-0">
                                                <h4 className="truncate text-sm font-bold text-white">{agent.name}</h4>
                                                <p className="truncate font-mono text-[11px] text-slate-400">
                                                    {agent.primaryWeapon} • {agent.weaponClass}
                                                </p>
                                            </div>
                                            <span className="shrink-0 rounded-md border border-white/10 bg-slate-900 px-2 py-1 font-mono text-[10px] font-semibold text-pink-200 tabular-nums">
                                                ♥ {agent.bondLevel}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                </div>

                <StrinovaAgentModal
                    agents={modalAgents}
                    activeIndex={selectedIndex}
                    onChangeIndex={setSelectedIndex}
                    onClose={() => setSelectedIndex(null)}
                    accentHex={accentHex}
                />
            </div>
        );
    }

    const hasActiveFilters = searchQuery.trim().length > 0 || factionFilter !== 'All' || roleFilter !== 'All';

    return (
        <div className="space-y-5">
            <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter agent faction">
                        <span className="font-mono text-[11px] text-slate-400 uppercase">Faction:</span>
                        {FACTION_FILTERS.map((faction) => {
                            const active = factionFilter === faction;
                            const activeClass =
                                faction === 'All'
                                    ? 'border-pink-400/55 bg-pink-500/20 text-pink-100'
                                    : FACTION_META[faction].activeChipClass;
                            return (
                                <button
                                    key={faction}
                                    type="button"
                                    onClick={() => setFactionFilter(faction)}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none ${
                                        active
                                            ? activeClass
                                            : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                    }`}
                                >
                                    {faction}
                                </button>
                            );
                        })}
                    </div>

                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search agent, weapon, faction, role..."
                        aria-label="Search agent, weapon, weapon class, faction, or role"
                        className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-pink-400/60 focus:outline-none lg:w-72"
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter agent role">
                        <span className="font-mono text-[11px] text-slate-400 uppercase">Role:</span>
                        {ROLE_FILTERS.map((role) => {
                            const active = roleFilter === role;
                            return (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setRoleFilter(role)}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none ${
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

                    <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {filteredAgents.length}/{data.agents.length} Agents
                        </span>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setFactionFilter('All');
                                    setRoleFilter('All');
                                }}
                                className="text-xs font-semibold text-pink-300 transition hover:text-pink-200 focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none"
                            >
                                Reset Filter
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {filteredAgents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada agen yang cocok dengan filter pencarian.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredAgents.map((agent) => {
                        const factionMeta = FACTION_META[agent.faction];
                        const roleBadge = ROLE_BADGE_CLASS[agent.role];
                        return (
                            <article
                                key={agent.id}
                                className={`group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur-md transition ${factionMeta.borderClass}`}
                            >
                                <button
                                    type="button"
                                    onClick={() => openAgentModal(agent)}
                                    className="relative h-56 w-full overflow-hidden bg-slate-950 text-left focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none"
                                >
                                    <MediaImage
                                        src={agent.portraitUrl || agent.avatarUrl}
                                        alt={`${agent.name} artwork`}
                                        lazy
                                        fallbackLabel={agent.name}
                                        fallbackAccentHex={factionMeta.accentHex}
                                        className={`h-full w-full object-cover object-top transition duration-300 group-hover:scale-105 ${
                                            agent.unlocked ? '' : 'grayscale opacity-60'
                                        }`}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                                        <span
                                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${factionMeta.badgeClass}`}
                                        >
                                            {agent.faction}
                                        </span>
                                        <span
                                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${roleBadge}`}
                                        >
                                            {agent.role}
                                        </span>
                                    </div>

                                    {agent.isMain ? (
                                        <span className="absolute top-3 right-3 rounded-full border border-pink-400/50 bg-pink-500/25 px-2 py-0.5 text-[10px] font-bold text-pink-100 backdrop-blur-sm">
                                            ★ Main
                                        </span>
                                    ) : (
                                        !agent.unlocked && (
                                            <span className="absolute top-3 right-3 rounded-full border border-slate-500/40 bg-slate-950/85 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                                                Locked
                                            </span>
                                        )
                                    )}

                                    <span className="absolute right-3 bottom-2.5 rounded-md border border-white/15 bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-pink-200 tabular-nums">
                                        ♥ Lv.{agent.bondLevel}
                                    </span>
                                </button>

                                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                                    <div className="flex items-center gap-2.5">
                                        <MediaImage
                                            src={agent.avatarUrl}
                                            alt={`${agent.name} avatar`}
                                            lazy
                                            fallbackLabel={agent.name}
                                            fallbackAccentHex={factionMeta.accentHex}
                                            className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover object-top"
                                        />
                                        <div className="min-w-0">
                                            <h3 className="truncate text-base font-bold text-white">{agent.name}</h3>
                                            <p className="truncate text-xs text-slate-300">{agent.primaryWeapon}</p>
                                            <p className="truncate font-mono text-[10px] text-slate-400">
                                                {agent.weaponClass}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => openAgentModal(agent)}
                                        className="w-full rounded-lg border border-white/15 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-pink-400/50 hover:bg-pink-500/15 hover:text-white focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none"
                                    >
                                        Inspect
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <StrinovaAgentModal
                agents={modalAgents}
                activeIndex={selectedIndex}
                onChangeIndex={setSelectedIndex}
                onClose={() => setSelectedIndex(null)}
                accentHex={accentHex}
            />
        </div>
    );
}
