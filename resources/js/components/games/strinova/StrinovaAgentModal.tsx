import { useEffect } from 'react';
import type { StrinovaAgent, StrinovaFaction, StrinovaRole } from '../../../types/game';
import { MediaImage } from '../../common/MediaImage';

export const FACTION_META: Record<
    StrinovaFaction,
    {
        badgeClass: string;
        activeChipClass: string;
        borderClass: string;
        accentHex: string;
        ambientGradient: string;
        tagline: string;
    }
> = {
    'P.U.S': {
        badgeClass: 'border-sky-400/45 bg-sky-500/20 text-sky-200',
        activeChipClass: 'border-sky-400/60 bg-sky-500/25 text-sky-100',
        borderClass: 'hover:border-sky-400/50',
        accentHex: '#38BDF8',
        ambientGradient: 'radial-gradient(circle at 22% 20%, rgba(56, 189, 248, 0.24), transparent 55%)',
        tagline: 'Law enforcement & order',
    },
    'The Scissors': {
        badgeClass: 'border-rose-400/45 bg-rose-500/20 text-rose-200',
        activeChipClass: 'border-rose-400/60 bg-rose-500/25 text-rose-100',
        borderClass: 'hover:border-rose-400/50',
        accentHex: '#FB7185',
        ambientGradient: 'radial-gradient(circle at 22% 20%, rgba(251, 113, 133, 0.24), transparent 55%)',
        tagline: 'Strike resistance syndicate',
    },
    Urbino: {
        badgeClass: 'border-amber-400/45 bg-amber-500/20 text-amber-200',
        activeChipClass: 'border-amber-400/60 bg-amber-500/25 text-amber-100',
        borderClass: 'hover:border-amber-400/50',
        accentHex: '#FBBF24',
        ambientGradient: 'radial-gradient(circle at 22% 20%, rgba(251, 191, 36, 0.22), transparent 55%)',
        tagline: 'Merchant guild & mercenaries',
    },
};

export const ROLE_BADGE_CLASS: Record<StrinovaRole, string> = {
    Duelist: 'border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-200',
    Vanguard: 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200',
    Controller: 'border-violet-400/35 bg-violet-500/15 text-violet-200',
    Sentinel: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
    Support: 'border-indigo-400/35 bg-indigo-500/15 text-indigo-200',
};

interface StrinovaAgentModalProps {
    agents: StrinovaAgent[];
    activeIndex: number | null;
    onChangeIndex: (index: number) => void;
    onClose: () => void;
    accentHex: string;
}

/**
 * Full-artwork Strinova Agent inspection modal with keyboard navigation and skill cards.
 */
export function StrinovaAgentModal({
    agents,
    activeIndex,
    onChangeIndex,
    onClose,
    accentHex,
}: StrinovaAgentModalProps) {
    useEffect(() => {
        if (activeIndex === null) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            } else if (event.key === 'ArrowLeft' && agents.length > 1) {
                onChangeIndex((activeIndex - 1 + agents.length) % agents.length);
            } else if (event.key === 'ArrowRight' && agents.length > 1) {
                onChangeIndex((activeIndex + 1) % agents.length);
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [activeIndex, agents.length, onChangeIndex, onClose]);

    if (activeIndex === null || activeIndex < 0 || activeIndex >= agents.length) {
        return null;
    }

    const agent = agents[activeIndex];
    const factionMeta = FACTION_META[agent.faction];
    const roleBadgeClass = ROLE_BADGE_CLASS[agent.role];
    const artworkSrc = agent.portraitUrl || agent.avatarUrl;
    const goPrev = () => onChangeIndex((activeIndex - 1 + agents.length) % agents.length);
    const goNext = () => onChangeIndex((activeIndex + 1) % agents.length);

    const skillCards = [
        {
            slot: 'Active Skill',
            name: agent.activeSkill,
            keyHint: 'Q',
            accentClass: 'border-sky-400/35 bg-sky-500/10 text-sky-200',
            keyClass: 'border-sky-400/45 bg-sky-500/20 text-sky-200',
        },
        {
            slot: 'Passive Skill',
            name: agent.passiveSkill,
            keyHint: 'P',
            accentClass: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
            keyClass: 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200',
        },
        {
            slot: 'Ultimate Skill',
            name: agent.ultimateSkill,
            keyHint: 'X',
            accentClass: 'border-pink-400/40 bg-pink-500/15 text-pink-200',
            keyClass: 'border-pink-400/50 bg-pink-500/25 text-pink-100',
        },
    ];

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`Inspect Agent ${agent.name}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-0 backdrop-blur-md sm:p-4"
            onClick={onClose}
        >
            <div
                className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden border border-white/15 bg-slate-950 shadow-2xl sm:h-[90vh] sm:max-h-[820px] sm:rounded-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div
                    className="pointer-events-none absolute inset-0 opacity-60"
                    style={{
                        backgroundImage: `${factionMeta.ambientGradient}, radial-gradient(circle at 82% 78%, ${accentHex}24, transparent 55%)`,
                    }}
                    aria-hidden="true"
                />

                <header className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950/80 px-4 py-3 backdrop-blur-md sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close agent modal"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-sm text-slate-200 transition hover:border-white/35 hover:text-white focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none"
                        >
                            ←
                        </button>
                        <div className="min-w-0">
                            <p className="font-mono text-[10px] font-semibold tracking-widest text-pink-300 uppercase">
                                Superstring Dossier
                            </p>
                            <h2 className="truncate text-sm font-bold text-white sm:text-base">{agent.name}</h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {agents.length > 1 && (
                            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900/80 p-0.5">
                                <button
                                    type="button"
                                    onClick={goPrev}
                                    aria-label="Previous agent"
                                    className="rounded-md px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none"
                                >
                                    ‹
                                </button>
                                <span className="px-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
                                    {activeIndex + 1}/{agents.length}
                                </span>
                                <button
                                    type="button"
                                    onClick={goNext}
                                    aria-label="Next agent"
                                    className="rounded-md px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none"
                                >
                                    ›
                                </button>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-xs text-slate-300 transition hover:border-white/35 hover:text-white focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none"
                        >
                            ✕
                        </button>
                    </div>
                </header>

                <div className="relative z-10 grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
                    {/* Left Stage — Full Portrait Artwork */}
                    <section className="relative flex flex-col justify-between gap-4 border-b border-white/10 p-5 lg:col-span-6 lg:border-r lg:border-b-0 lg:p-6">
                        <div className="relative z-10 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${factionMeta.badgeClass}`}
                                >
                                    {agent.faction}
                                </span>
                                <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${roleBadgeClass}`}
                                >
                                    {agent.role}
                                </span>
                                {agent.unlocked ? (
                                    <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                                        Unlocked
                                    </span>
                                ) : (
                                    <span className="rounded-full border border-slate-500/40 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                                        Locked
                                    </span>
                                )}
                                {agent.isMain && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-pink-400/50 bg-pink-500/20 px-2.5 py-0.5 text-[11px] font-bold text-pink-200">
                                        <span aria-hidden="true">★</span>
                                        Main
                                    </span>
                                )}
                            </div>

                            <div>
                                <p className="text-xs font-medium text-slate-400">{factionMeta.tagline}</p>
                                <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                    {agent.name}
                                </h3>
                            </div>
                        </div>

                        <div className="relative z-10 flex flex-1 items-center justify-center py-2">
                            <div className="relative flex h-72 w-full max-w-md items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50 sm:h-96 lg:h-[440px]">
                                <MediaImage
                                    src={artworkSrc}
                                    alt={`${agent.name} full artwork`}
                                    lazy={false}
                                    fallbackLabel={agent.name}
                                    fallbackAccentHex={factionMeta.accentHex}
                                    className="h-full w-full object-contain object-center"
                                />
                            </div>
                        </div>

                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/75 px-4 py-2.5 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                                <MediaImage
                                    src={agent.avatarUrl}
                                    alt={`${agent.name} avatar`}
                                    lazy={false}
                                    fallbackLabel={agent.name}
                                    fallbackAccentHex={factionMeta.accentHex}
                                    className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover object-top"
                                />
                                <div>
                                    <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                                        Primary Weapon
                                    </p>
                                    <p className="text-sm font-bold text-white">{agent.primaryWeapon}</p>
                                </div>
                            </div>
                            <span className="rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1 font-mono text-xs font-semibold text-slate-200">
                                {agent.weaponClass}
                            </span>
                        </div>
                    </section>

                    {/* Right Panel — Loadout, Bond & Skills */}
                    <section className="flex flex-col justify-between gap-6 bg-slate-900/55 p-5 sm:p-6 lg:col-span-6 lg:overflow-y-auto">
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-white/10 bg-slate-950/75 p-4">
                                    <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                                        Bond Level
                                    </p>
                                    <p className="mt-1.5 flex items-baseline gap-1.5 font-mono text-2xl font-bold text-white tabular-nums">
                                        <span className="text-lg text-pink-400" aria-hidden="true">
                                            ♥
                                        </span>
                                        <span>Lv. {agent.bondLevel}</span>
                                    </p>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-slate-950/75 p-4">
                                    <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                                        Weapon Class
                                    </p>
                                    <p className="mt-1.5 text-lg font-bold text-white">{agent.weaponClass}</p>
                                    <p className="truncate font-mono text-[11px] text-slate-400">
                                        {agent.primaryWeapon}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
                                        Superstring Skill Kit
                                    </h4>
                                    <span className="font-mono text-[10px] text-slate-500">3 Abilities</span>
                                </div>

                                {skillCards.map((skill) => (
                                    <div
                                        key={skill.slot}
                                        className={`flex items-center justify-between gap-4 rounded-xl border p-4 ${skill.accentClass}`}
                                    >
                                        <div className="min-w-0">
                                            <p className="font-mono text-[10px] font-semibold tracking-wider uppercase opacity-85">
                                                {skill.slot}
                                            </p>
                                            <p className="mt-1 text-base font-bold text-white">{skill.name}</p>
                                        </div>
                                        <span
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${skill.keyClass}`}
                                            aria-hidden="true"
                                        >
                                            {skill.keyHint}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4">
                                <h4 className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                    Profile Summary
                                </h4>
                                <dl className="mt-3 divide-y divide-white/5 text-sm">
                                    <div className="flex items-center justify-between py-2">
                                        <dt className="text-slate-400">Faction</dt>
                                        <dd className="font-semibold text-white">{agent.faction}</dd>
                                    </div>
                                    <div className="flex items-center justify-between py-2">
                                        <dt className="text-slate-400">Combat Role</dt>
                                        <dd className="font-semibold text-white">{agent.role}</dd>
                                    </div>
                                    <div className="flex items-center justify-between py-2">
                                        <dt className="text-slate-400">Roster Status</dt>
                                        <dd className="font-semibold text-white">
                                            {agent.unlocked
                                                ? agent.isMain
                                                    ? 'Unlocked • Main'
                                                    : 'Unlocked'
                                                : 'Locked'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>

                        <p className="text-[11px] text-slate-500">
                            Tip: Gunakan tombol panah{' '}
                            <span className="rounded border border-white/15 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                                ←
                            </span>{' '}
                            <span className="rounded border border-white/15 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                                →
                            </span>{' '}
                            untuk berpindah agen, atau{' '}
                            <span className="rounded border border-white/15 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                                Esc
                            </span>{' '}
                            untuk menutup.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
