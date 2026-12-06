import { useMemo, useState } from 'react';
import type { Gf2Data, Gf2Doll, MediaAsset } from '../../../types/game';
import { KpiCard } from '../../common/KpiCard';
import { MediaImage } from '../../common/MediaImage';

interface Gf2ViewProps {
    data: Gf2Data;
    mode: 'overview' | 'roster';
    accentHex: string;
    onOpenMedia: (asset: MediaAsset) => void;
}

/**
 * Girls' Frontline 2: Exilium commander overview, Neural Helix matrix, and T-Doll roster with on-demand role videos.
 */
export function Gf2View({ data, mode, accentHex, onOpenMedia }: Gf2ViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [weaponFilter, setWeaponFilter] = useState<string>('All');

    const weaponClasses = useMemo(() => {
        const unique = Array.from(new Set(data.dolls.map((doll) => doll.weaponClass)));
        return ['All', ...unique];
    }, [data.dolls]);

    const filteredDolls = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return data.dolls.filter((doll) => {
            const matchesWeapon = weaponFilter === 'All' || doll.weaponClass === weaponFilter;
            const matchesQuery =
                query.length === 0 ||
                doll.name.toLowerCase().includes(query) ||
                doll.weaponClass.toLowerCase().includes(query);
            return matchesWeapon && matchesQuery;
        });
    }, [data.dolls, searchQuery, weaponFilter]);

    const openDollPortrait = (doll: Gf2Doll) => {
        onOpenMedia({
            id: `gf2-portrait-${doll.id}`,
            title: `${doll.name} — ${doll.weaponClass} (${doll.rarity})`,
            category: 'image',
            url: doll.portraitUrl,
            caption: `Lv. ${doll.level} • Neural Helix: ${doll.neuralHelixStage} • Fortification: ${doll.fortification}`,
        });
    };

    const openDollVideo = (doll: Gf2Doll) => {
        if (!doll.previewVideoUrl) {
            return;
        }
        onOpenMedia({
            id: `gf2-video-${doll.id}`,
            title: `${doll.name} — Role Combat Showcase`,
            category: 'video',
            url: doll.previewVideoUrl,
            posterUrl: doll.portraitUrl,
            caption: `Cuplikan video role ${doll.name} (${doll.weaponClass}). Dimuat on-demand.`,
        });
    };

    if (mode === 'overview') {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard label="Commander Level" value={`Lv. ${data.commanderLevel}`} accentHex={accentHex} />
                    <KpiCard label="Campaign Chapter" value={data.campaignChapter} accentHex={accentHex} />
                    <KpiCard label="Weekly Boss" value={data.weeklyBossTier} accentHex="#10B981" />
                    <KpiCard
                        label="Active Platoon"
                        value={data.platoonName}
                        subtext={`${data.dolls.length} Tactical Dolls`}
                        accentHex="#94A3B8"
                    />
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 backdrop-blur-md">
                    <div className="flex flex-col gap-1 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-base font-bold text-white">Elmo Squad Neural Helix & Fortification</h3>
                            <p className="text-xs text-slate-400">
                                Ringkasan kunci Neural Helix dan tingkat Fortification per T-Doll
                            </p>
                        </div>
                        <span className="font-mono text-xs text-amber-300 tabular-nums">
                            Platoon: {data.platoonName}
                        </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                        {data.dolls.map((doll) => (
                            <div
                                key={doll.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/65 p-3"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <MediaImage
                                        src={doll.avatarUrl}
                                        alt={doll.name}
                                        lazy
                                        fallbackLabel={doll.name}
                                        fallbackAccentHex={accentHex}
                                        className="h-11 w-11 shrink-0 rounded-lg border border-white/15 object-cover"
                                    />
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="truncate text-sm font-bold text-white">{doll.name}</p>
                                            <span className="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                                                {doll.fortification}
                                            </span>
                                        </div>
                                        <p className="truncate text-xs text-slate-400">
                                            {doll.weaponClass} • Lv. {doll.level}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    <span className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-200 tabular-nums">
                                        {doll.neuralHelixStage}
                                    </span>
                                    {doll.previewVideoUrl && (
                                        <button
                                            type="button"
                                            onClick={() => openDollVideo(doll)}
                                            className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                                        >
                                            ▶ Video
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter weapon class">
                    {weaponClasses.map((weapon) => {
                        const active = weaponFilter === weapon;
                        return (
                            <button
                                key={weapon}
                                type="button"
                                onClick={() => setWeaponFilter(weapon)}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none ${
                                    active
                                        ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                                        : 'border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:text-white'
                                }`}
                            >
                                {weapon}
                            </button>
                        );
                    })}
                </div>

                <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari T-Doll atau weapon..."
                    aria-label="Cari T-Doll atau weapon"
                    className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400/60 focus:outline-none sm:w-64"
                />
            </div>

            {filteredDolls.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada T-Doll yang cocok dengan filter pencarian.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredDolls.map((doll) => (
                        <article
                            key={doll.id}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 backdrop-blur-md transition hover:border-amber-400/40"
                        >
                            <div className="relative h-56 overflow-hidden bg-slate-950">
                                <MediaImage
                                    src={doll.portraitUrl}
                                    alt={`${doll.name} illustration`}
                                    lazy
                                    fallbackLabel={doll.name}
                                    fallbackAccentHex={accentHex}
                                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                    <span className="rounded border border-amber-400/40 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                                        {doll.rarity}
                                    </span>
                                    <span className="rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                                        {doll.weaponClass}
                                    </span>
                                </div>

                                <span className="absolute top-3 right-3 rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums">
                                    {doll.fortification}
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col justify-between space-y-4 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <MediaImage
                                            src={doll.avatarUrl}
                                            alt={`${doll.name} avatar`}
                                            lazy
                                            fallbackLabel={doll.name}
                                            fallbackAccentHex={accentHex}
                                            className="h-10 w-10 rounded-lg border border-white/15 object-cover"
                                        />
                                        <div>
                                            <h3 className="text-base font-bold text-white">{doll.name}</h3>
                                            <p className="font-mono text-xs text-slate-400 tabular-nums">
                                                Lv. {doll.level} • {doll.neuralHelixStage}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 border-t border-white/10 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => openDollPortrait(doll)}
                                        className="flex-1 rounded-lg border border-white/15 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:text-white focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                                    >
                                        Portrait
                                    </button>
                                    {doll.previewVideoUrl && (
                                        <button
                                            type="button"
                                            onClick={() => openDollVideo(doll)}
                                            className="flex-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                                        >
                                            ▶ Role Video
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
