import type { SteamScreenshot } from '../../types/game';
import { MediaImage } from './MediaImage';
import type { ModalMediaAsset } from './MediaModal';

interface SteamScreenshotsSectionProps {
    screenshots: SteamScreenshot[];
    gameName: string;
    accentHex: string;
    onSelect: (asset: ModalMediaAsset) => void;
}

/**
 * Displays public Steam Community screenshots with lightbox modal preview and external Steam source links.
 */
export function SteamScreenshotsSection({ screenshots, gameName, accentHex, onSelect }: SteamScreenshotsSectionProps) {
    if (screenshots.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="steam-screenshots-heading" className="space-y-4 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                    <h3 id="steam-screenshots-heading" className="text-base font-bold text-white">
                        Steam Community Screenshots
                    </h3>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
                        {screenshots.length}
                    </span>
                </div>
                <p className="text-xs text-slate-400">Tangkapan layar publik terbaru dari profil Steam</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {screenshots.map((shot) => {
                    const displayTitle = shot.title || `Screenshot #${shot.id}`;
                    const previewSrc = shot.thumbnailUrl ?? shot.imageUrl;

                    return (
                        <article
                            key={shot.id}
                            className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-900/80 backdrop-blur-md transition hover:border-white/25"
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    onSelect({
                                        id: `steam-shot-${shot.id}`,
                                        title: displayTitle,
                                        category: 'image',
                                        url: shot.imageUrl,
                                        caption: `Steam Community screenshot for ${gameName}`,
                                        sourceUrl: shot.sourceUrl,
                                    })
                                }
                                className="relative aspect-video w-full overflow-hidden bg-slate-950 text-left focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                            >
                                <MediaImage
                                    src={previewSrc}
                                    alt={displayTitle}
                                    lazy
                                    fallbackLabel="STEAM"
                                    fallbackAccentHex={accentHex}
                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                                <span className="absolute top-2.5 right-2.5 rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-sky-300 uppercase backdrop-blur-sm">
                                    STEAM
                                </span>
                            </button>

                            <div className="flex items-center justify-between gap-3 p-3.5">
                                <h4 className="line-clamp-1 text-xs font-semibold text-white">{displayTitle}</h4>
                                {shot.sourceUrl && (
                                    <a
                                        href={shot.sourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="shrink-0 font-mono text-[11px] font-semibold text-sky-300 transition hover:text-sky-200 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                    >
                                        Steam ↗
                                    </a>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
