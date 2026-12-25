import { useEffect } from 'react';
import type { MediaAsset } from '../../types/game';
import { MediaImage } from './MediaImage';

export interface ModalMediaAsset extends MediaAsset {
    sourceUrl?: string;
}

interface MediaModalProps {
    asset: ModalMediaAsset | null;
    onClose: () => void;
    accentHex?: string;
}

/**
 * Lightbox modal for images, on-demand local MP4 videos (preload="none"), and YouTube embeds.
 */
export function MediaModal({ asset, onClose, accentHex = '#38BDF8' }: MediaModalProps) {
    useEffect(() => {
        if (!asset) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [asset, onClose]);

    if (!asset) {
        return null;
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={asset.title}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
        >
            <div
                onClick={(event) => event.stopPropagation()}
                className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl"
                style={{ boxShadow: `0 25px 50px -12px ${accentHex}22` }}
            >
                <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
                    <div className="min-w-0">
                        <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                            {asset.category}
                        </span>
                        <h3 className="truncate text-base font-semibold text-white">{asset.title}</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close media modal"
                        className="rounded-lg border border-white/15 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                    >
                        Esc / Close
                    </button>
                </div>

                <div className="flex items-center justify-center bg-slate-950 p-3 sm:p-5">
                    {asset.category === 'image' && (
                        <MediaImage
                            src={asset.url}
                            alt={asset.title}
                            lazy={false}
                            fallbackAccentHex={accentHex}
                            className="max-h-[75vh] w-auto max-w-full rounded-lg object-contain"
                        />
                    )}

                    {asset.category === 'video' && (
                        <video
                            key={asset.url}
                            controls
                            preload="none"
                            poster={asset.posterUrl}
                            playsInline
                            className="max-h-[75vh] w-full rounded-lg bg-black"
                        >
                            <source src={asset.url} type="video/mp4" />
                            Browser Anda tidak mendukung pemutaran video HTML5.
                        </video>
                    )}

                    {asset.category === 'youtube' && (
                        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                            <iframe
                                src={asset.url}
                                title={asset.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="h-full w-full border-0"
                            />
                        </div>
                    )}
                </div>

                {(asset.caption || asset.sourceUrl) && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-slate-900/90 px-5 py-3 text-xs text-slate-300">
                        <p className="min-w-0 flex-1">{asset.caption ?? ''}</p>
                        {asset.sourceUrl && (
                            <a
                                href={asset.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="shrink-0 font-semibold text-sky-300 transition hover:text-sky-200 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                            >
                                View on Steam ↗
                            </a>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
