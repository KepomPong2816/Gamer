import { useEffect, useState } from 'react';
import type { StarSaviorGearSlot, StarSaviorSkill, StarSaviorUnit } from '../../../types/game';
import { MediaImage } from '../../common/MediaImage';

interface StarSaviorCharacterModalProps {
    saviors: StarSaviorUnit[];
    activeIndex: number | null;
    onChangeIndex: (index: number) => void;
    onClose: () => void;
    accentHex: string;
}

type ModalTab = 'default' | 'skills' | 'archive' | 'gear' | 'affection';

const DEFAULT_SKILL_SLOTS: StarSaviorSkill['slot'][] = [
    'Unique Passive',
    'Basic Skill',
    'Special Skill',
    'Ultimate Skill',
];

const DEFAULT_GEAR_SLOTS = ['Weapon', 'Gloves', 'Armor', 'Necklace', 'Ring', 'Boots'];

const ATTRIBUTE_BADGE_CLASS: Record<string, string> = {
    sun: 'border-rose-400/45 bg-rose-500/20 text-rose-200',
    moon: 'border-sky-400/45 bg-sky-500/20 text-sky-200',
    star: 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200',
    order: 'border-amber-400/45 bg-amber-500/20 text-amber-200',
    chaos: 'border-violet-400/45 bg-violet-500/20 text-violet-200',
};

function getAttributeClass(attribute?: string): string {
    if (!attribute) {
        return 'border-white/15 bg-slate-800/80 text-slate-300';
    }
    return ATTRIBUTE_BADGE_CLASS[attribute.trim().toLowerCase()] ?? 'border-sky-400/30 bg-sky-500/15 text-sky-200';
}

function formatNumber(value?: number): string {
    if (value === undefined || value === null) {
        return '—';
    }
    return value.toLocaleString('en-US');
}

function formatText(value?: string): string {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : '—';
}

/**
 * Full-screen in-game style Savior detail modal with 5 progression tabs and keyboard navigation.
 */
export function StarSaviorCharacterModal({
    saviors,
    activeIndex,
    onChangeIndex,
    onClose,
    accentHex,
}: StarSaviorCharacterModalProps) {
    const [activeTab, setActiveTab] = useState<ModalTab>('default');

    useEffect(() => {
        if (activeIndex === null) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            } else if (event.key === 'ArrowLeft' && saviors.length > 1) {
                onChangeIndex((activeIndex - 1 + saviors.length) % saviors.length);
            } else if (event.key === 'ArrowRight' && saviors.length > 1) {
                onChangeIndex((activeIndex + 1) % saviors.length);
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [activeIndex, onChangeIndex, onClose, saviors.length]);

    if (activeIndex === null || activeIndex < 0 || activeIndex >= saviors.length) {
        return null;
    }

    const unit = saviors[activeIndex];
    const goldStars = unit.stars ?? 0;
    const attribute = unit.attribute ?? unit.element;
    const sigilStage = unit.stellarSigil ?? 0;
    const sigilBonusPercent = sigilStage * 2;
    const affection = unit.affectionLevel ?? (unit.bondLevel > 0 ? unit.bondLevel : undefined);
    const portraitSrc = unit.standImageUrl || unit.thumbnailUrl;

    const skills: StarSaviorSkill[] =
        unit.skills && unit.skills.length > 0 ? unit.skills : DEFAULT_SKILL_SLOTS.map((slot) => ({ slot }));

    const gearSlots: StarSaviorGearSlot[] =
        unit.gear && unit.gear.length > 0 ? unit.gear : DEFAULT_GEAR_SLOTS.map((slot) => ({ slot, equipped: false }));

    const modalTabs: { key: ModalTab; label: string; short: string }[] = [
        { key: 'default', label: 'Default', short: 'Stats' },
        { key: 'skills', label: 'Skills', short: 'Skills' },
        { key: 'archive', label: 'Stellar Archive', short: 'Archive' },
        { key: 'gear', label: 'Gear', short: 'Gear' },
        { key: 'affection', label: 'Affection', short: 'Bond' },
    ];

    const statsRows = [
        { label: 'ATK', value: formatNumber(unit.stats?.atk) },
        { label: 'HP', value: formatNumber(unit.stats?.hp) },
        { label: 'DEF', value: formatNumber(unit.stats?.def) },
        { label: 'SPD', value: formatNumber(unit.stats?.spd) },
        { label: 'CRIT Rate', value: formatText(unit.stats?.critRate) },
        { label: 'CRIT DMG', value: formatText(unit.stats?.critDmg) },
        { label: 'Effect Hit', value: formatText(unit.stats?.effectHit) },
        { label: 'Effect RES', value: formatText(unit.stats?.effectRes) },
    ];

    const archivePillars = [
        { code: 'SB', value: unit.stellarArchive?.sb, color: 'text-orange-300 border-orange-500/30 bg-orange-500/10' },
        { code: 'SE', value: unit.stellarArchive?.se, color: 'text-violet-300 border-violet-500/30 bg-violet-500/10' },
        { code: 'SG', value: unit.stellarArchive?.sg, color: 'text-sky-300 border-sky-500/30 bg-sky-500/10' },
        { code: 'C', value: unit.stellarArchive?.c, color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' },
        { code: 'E', value: unit.stellarArchive?.e, color: 'text-slate-200 border-white/20 bg-slate-800/80' },
    ];

    const equippedGearCount = gearSlots.filter((g) => g.equipped).length;
    const goPrev = () => onChangeIndex((activeIndex - 1 + saviors.length) % saviors.length);
    const goNext = () => onChangeIndex((activeIndex + 1) % saviors.length);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`Detail Savior ${unit.name}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-0 backdrop-blur-md sm:p-4"
            onClick={onClose}
        >
            <div
                className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden border border-white/15 bg-slate-950 shadow-2xl sm:h-[90vh] sm:max-h-[820px] sm:rounded-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                        backgroundImage: `radial-gradient(circle at 22% 20%, ${accentHex}28, transparent 52%), radial-gradient(circle at 80% 75%, rgba(139, 92, 246, 0.22), transparent 55%)`,
                    }}
                    aria-hidden="true"
                />

                <header className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950/80 px-4 py-3 backdrop-blur-md sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup modal detail"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-sm text-slate-200 transition hover:border-white/35 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                        >
                            ←
                        </button>
                        <div className="min-w-0">
                            <p className="font-mono text-[10px] font-semibold tracking-widest text-sky-300 uppercase">
                                Savior Detail
                            </p>
                            <h2 className="truncate text-sm font-bold text-white sm:text-base">{unit.name}</h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {saviors.length > 1 && (
                            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900/80 p-0.5">
                                <button
                                    type="button"
                                    onClick={goPrev}
                                    aria-label="Savior sebelumnya"
                                    className="rounded-md px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                >
                                    ‹
                                </button>
                                <span className="px-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
                                    {activeIndex + 1}/{saviors.length}
                                </span>
                                <button
                                    type="button"
                                    onClick={goNext}
                                    aria-label="Savior berikutnya"
                                    className="rounded-md px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                >
                                    ›
                                </button>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-xs text-slate-300 transition hover:border-white/35 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                        >
                            ✕
                        </button>
                    </div>
                </header>

                <div className="relative z-10 grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
                    {/* Left Stage — Character Header, Artwork, & Stellar Sigil */}
                    <section className="relative flex flex-col justify-between gap-4 border-b border-white/10 p-5 lg:col-span-6 lg:border-r lg:border-b-0 lg:p-6">
                        {unit.backImageUrl && (
                            <MediaImage
                                src={unit.backImageUrl}
                                alt={`${unit.name} backdrop`}
                                lazy={false}
                                fallbackLabel={unit.name}
                                fallbackAccentHex={accentHex}
                                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
                            />
                        )}

                        <div className="relative z-10 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded border border-amber-400/50 bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                                    {unit.rarity}
                                </span>
                                <span
                                    className="inline-flex items-center gap-0.5 text-sm"
                                    aria-label={`Stars ${goldStars}`}
                                >
                                    {[1, 2, 3].map((star) => (
                                        <span
                                            key={star}
                                            className={star <= goldStars ? 'text-amber-400' : 'text-slate-700'}
                                        >
                                            ★
                                        </span>
                                    ))}
                                </span>
                                {unit.stellarSigil !== undefined && unit.stellarSigil > 0 && (
                                    <span className="inline-flex items-center gap-1 rounded border border-violet-400/50 bg-violet-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-violet-200">
                                        ✦ {unit.stellarSigil}/7
                                    </span>
                                )}
                                {attribute && (
                                    <span
                                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${getAttributeClass(attribute)}`}
                                    >
                                        {attribute}
                                    </span>
                                )}
                            </div>

                            <div>
                                <p className="text-xs font-medium text-slate-300">
                                    {unit.title ? `${unit.title} • ${unit.role}` : unit.role}
                                </p>
                                <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                    {unit.name}
                                </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-lg border border-white/15 bg-slate-900/80 px-2.5 py-1 font-mono font-bold text-amber-300 tabular-nums">
                                    {unit.level > 0 ? `Lv. ${unit.level}` : 'Lv. —'}
                                </span>
                                {unit.starLink && (
                                    <span className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 font-semibold text-sky-200">
                                        Star Link Active
                                    </span>
                                )}
                                {affection !== undefined && (
                                    <span className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-2.5 py-1 font-mono font-semibold text-rose-200 tabular-nums">
                                        ♥ {affection}
                                    </span>
                                )}
                            </div>

                            <div className="pt-1">
                                <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                                    Combat Power
                                </p>
                                <p className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl">
                                    {formatNumber(unit.combatPower)}
                                </p>
                            </div>
                        </div>

                        <div className="relative z-10 flex flex-1 items-center justify-center py-2">
                            <div className="relative flex h-64 w-full max-w-sm items-center justify-center sm:h-80 lg:h-[360px]">
                                <MediaImage
                                    src={portraitSrc}
                                    alt={`${unit.name} artwork`}
                                    lazy={false}
                                    fallbackLabel={unit.name}
                                    fallbackAccentHex={accentHex}
                                    className="h-full w-full rounded-2xl object-contain"
                                />
                            </div>
                        </div>

                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/75 px-4 py-2.5 backdrop-blur-sm">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/40 bg-violet-500/15 text-sm text-violet-200">
                                    ✦
                                </span>
                                <div>
                                    <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                                        Stellar Sigil
                                    </p>
                                    <p className="font-mono text-xs font-bold text-white tabular-nums">
                                        {unit.stellarSigil !== undefined
                                            ? `Stage ${unit.stellarSigil}/7${sigilBonusPercent > 0 ? ` (+${sigilBonusPercent}%)` : ''}`
                                            : '—'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-right text-xs">
                                <div>
                                    <p className="font-mono text-[10px] text-slate-400 uppercase">Gear</p>
                                    <p className="font-mono font-bold text-white tabular-nums">{equippedGearCount}/6</p>
                                </div>
                                <div>
                                    <p className="font-mono text-[10px] text-slate-400 uppercase">Archive</p>
                                    <p className="font-mono font-bold text-amber-300 tabular-nums">
                                        {formatText(unit.stellarArchive?.grade)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Right Panel — 5 In-Game Detail Tabs */}
                    <section className="flex flex-col bg-slate-900/55 lg:col-span-6 lg:overflow-y-auto">
                        <div
                            role="tablist"
                            aria-label="Savior detail tabs"
                            className="flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-slate-950/60 p-2.5"
                        >
                            {modalTabs.map((tab) => {
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                            isActive
                                                ? 'border-sky-400/50 bg-sky-500/20 text-white'
                                                : 'border-white/10 bg-slate-900/60 text-slate-400 hover:border-white/25 hover:text-slate-200'
                                        }`}
                                    >
                                        <span className="hidden sm:inline">{tab.label}</span>
                                        <span className="sm:hidden">{tab.short}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex-1 p-5 sm:p-6">
                            {activeTab === 'default' && (
                                <div className="space-y-5">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                                            <p className="font-mono text-[10px] tracking-wider text-sky-300 uppercase">
                                                Level {unit.starLink ? '• Star Link' : ''}
                                            </p>
                                            <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                                                {unit.level > 0 ? unit.level : '—'}
                                                <span className="ml-1 text-xs font-normal text-slate-400">
                                                    / {unit.maxLevel}
                                                </span>
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5">
                                            <p className="font-mono text-[10px] tracking-wider text-violet-300 uppercase">
                                                Resonance
                                            </p>
                                            <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                                                {formatNumber(unit.resonance)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/70">
                                        <div className="border-b border-white/10 px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-300 uppercase">
                                            Combat Stats
                                        </div>
                                        <dl className="divide-y divide-white/5">
                                            {statsRows.map((row) => (
                                                <div
                                                    key={row.label}
                                                    className="flex items-center justify-between px-4 py-2.5 text-sm"
                                                >
                                                    <dt className="text-slate-400">{row.label}</dt>
                                                    <dd className="font-mono font-semibold text-white tabular-nums">
                                                        {row.value}
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'skills' && (
                                <div className="space-y-3">
                                    <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                                        Skills
                                    </p>
                                    {skills.map((skill) => (
                                        <div
                                            key={skill.slot}
                                            className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-slate-950/75 p-4"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-mono text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
                                                    {skill.slot}
                                                </p>
                                                <p className="mt-1 truncate text-sm font-bold text-white">
                                                    {formatText(skill.name)}
                                                </p>
                                            </div>
                                            <span className="shrink-0 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1 font-mono text-xs font-bold text-amber-200 tabular-nums">
                                                {skill.level !== undefined ? `Lv. ${skill.level}` : 'Lv. —'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'archive' && (
                                <div className="space-y-5">
                                    <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                                        Stellar Archive
                                    </p>

                                    <div className="flex items-center justify-between rounded-2xl border border-violet-400/30 bg-slate-950/80 p-5">
                                        <div>
                                            <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                                                Archive Rating
                                            </p>
                                            <p className="mt-1 font-mono text-3xl font-bold text-amber-300">
                                                {formatText(unit.stellarArchive?.grade)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                                                Archive Power
                                            </p>
                                            <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                                                {formatNumber(unit.stellarArchive?.power)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-5 gap-2">
                                        {archivePillars.map((pillar) => (
                                            <div
                                                key={pillar.code}
                                                className={`rounded-xl border p-3 text-center ${pillar.color}`}
                                            >
                                                <p className="font-mono text-xs font-bold">{pillar.code}</p>
                                                <p className="mt-1 font-mono text-sm font-bold text-white tabular-nums">
                                                    {formatNumber(pillar.value)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'gear' &&
                                (() => {
                                    const activeGearSets = unit.gearSets ?? [];
                                    const setSlots = [0, 1, 2].map((index) => activeGearSets[index] ?? null);

                                    return (
                                        <div className="space-y-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                                                    Gear ({equippedGearCount}/6 Equipped)
                                                </p>
                                                {activeGearSets.length > 0 && (
                                                    <span className="rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200 tabular-nums">
                                                        {activeGearSets.length}/3 Sets Active
                                                    </span>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                                                <div className="grid grid-cols-2 gap-3 sm:col-span-8 sm:grid-cols-3">
                                                    {gearSlots.map((gear) => (
                                                        <div
                                                            key={gear.slot}
                                                            className={`flex min-h-[100px] flex-col justify-between rounded-xl border p-3.5 ${
                                                                gear.equipped
                                                                    ? 'border-amber-400/35 bg-gradient-to-br from-amber-500/15 to-slate-950/90'
                                                                    : 'border-dashed border-white/15 bg-slate-950/45'
                                                            }`}
                                                        >
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                                    {gear.slot}
                                                                </span>
                                                                {gear.tier && (
                                                                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                                                                        {gear.tier}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {gear.equipped ? (
                                                                <div className="mt-2 space-y-0.5">
                                                                    <p className="font-mono text-base font-bold text-white tabular-nums">
                                                                        {gear.enhance ?? gear.label}
                                                                    </p>
                                                                    {gear.setName && (
                                                                        <p className="truncate text-[11px] text-amber-200/90">
                                                                            {gear.setName}
                                                                        </p>
                                                                    )}
                                                                    {!gear.enhance && gear.label && (
                                                                        <p className="truncate text-[11px] text-slate-300">
                                                                            {gear.label}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <p className="mt-3 text-xs text-slate-500">
                                                                    Empty Slot
                                                                </p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="flex flex-col gap-2 sm:col-span-4">
                                                    <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase sm:sr-only">
                                                        Active Gear Sets
                                                    </p>
                                                    <div className="grid grid-cols-3 gap-2 sm:flex sm:h-full sm:flex-col sm:justify-between">
                                                        {setSlots.map((setName, index) => (
                                                            <div
                                                                key={`gear-set-${index}`}
                                                                className={`flex min-h-[62px] flex-1 flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center ${
                                                                    setName
                                                                        ? 'border-amber-400/45 bg-gradient-to-br from-amber-500/20 to-slate-950/90 text-amber-200'
                                                                        : 'border-dashed border-white/15 bg-slate-950/45 text-slate-500'
                                                                }`}
                                                            >
                                                                {setName ? (
                                                                    <>
                                                                        <span
                                                                            className="text-xs leading-none text-amber-300"
                                                                            aria-hidden="true"
                                                                        >
                                                                            ✦
                                                                        </span>
                                                                        <span className="mt-1 line-clamp-2 text-[11px] font-semibold text-white">
                                                                            {setName}
                                                                        </span>
                                                                    </>
                                                                ) : (
                                                                    <span className="text-[11px]">Empty Set</span>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}

                            {activeTab === 'affection' && (
                                <div className="space-y-5">
                                    <div className="flex items-center gap-5 rounded-2xl border border-rose-400/30 bg-slate-950/80 p-5">
                                        <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-rose-400/70 bg-rose-500/15">
                                            <span className="text-[10px] font-semibold text-rose-200">♥ Lv</span>
                                            <span className="font-mono text-2xl font-bold text-white tabular-nums">
                                                {affection !== undefined ? affection : '—'}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-mono text-[10px] tracking-wider text-rose-300 uppercase">
                                                Affection
                                            </p>
                                            <h4 className="mt-0.5 text-lg font-bold text-white">
                                                {affection !== undefined && affection >= 60 ? 'MAX Bond' : unit.name}
                                            </h4>
                                            <p className="mt-1 text-xs text-slate-400">
                                                {affection !== undefined
                                                    ? `Level afeksi saat ini: ${affection}`
                                                    : 'Belum diisi di data/starsavior.xlsx'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-violet-400/30 bg-slate-950/80 p-5">
                                        <p className="font-mono text-[10px] tracking-wider text-violet-300 uppercase">
                                            Limit Break &amp; Stellar Sigil
                                        </p>
                                        <div className="mt-3 flex flex-wrap items-start gap-6">
                                            <div>
                                                <p className="text-[11px] text-slate-400">Limit Break (Max 3★)</p>
                                                <p className="mt-0.5 text-lg tracking-widest">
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
                                                </p>
                                                {goldStars > 0 && (
                                                    <p className="mt-1 font-mono text-[11px] text-amber-200/90">
                                                        Unique Passive +{goldStars} Lv
                                                    </p>
                                                )}
                                            </div>
                                            <div className="h-12 w-px bg-white/10" aria-hidden="true" />
                                            <div>
                                                <p className="text-[11px] text-slate-400">Stellar Sigil (Max 7)</p>
                                                <p className="mt-0.5 font-mono text-lg font-bold text-violet-200 tabular-nums">
                                                    {unit.stellarSigil !== undefined
                                                        ? `✦ ${unit.stellarSigil} / 7`
                                                        : '—'}
                                                </p>
                                                {sigilBonusPercent > 0 && (
                                                    <p className="mt-1 font-mono text-[11px] text-violet-200/90">
                                                        +{sigilBonusPercent}% ATK / HP / DEF
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <p className="mt-6 text-[11px] text-slate-500">
                                Tip: Data yang masih bertanda <span className="font-mono text-slate-300">—</span> bisa
                                langsung dilengkapi di{' '}
                                <span className="font-mono text-slate-300">data/starsavior.xlsx</span> lalu refresh
                                halaman.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
