import { useMemo, useState } from 'react';
import type { MediaAsset } from '../../types/game';
import { MediaImage } from './MediaImage';

interface MediaGalleryProps {
    items: MediaAsset[];
    onSelect: (asset: MediaAsset) => void;
    accentHex?: string;
}

type GalleryFilter = 'all' | 'image' | 'video';

/**
 * Lazy-loaded media gallery grid. Videos render poster thumbnails only and load on-demand in MediaModal.
 */
export function MediaGallery({ items, onSelect, accentHex = '#38BDF8' }: MediaGalleryProps) {
    const [filter, setFilter] = useState<GalleryFilter>('all');

    const counts = useMemo(() => {
        const images = items.filter((item) => item.category === 'image').length;
        const videos = items.filter((item) => item.category === 'video' || item.category === 'youtube').length;
        return { all: items.length, images, videos };
    }, [items]);

    const filteredItems = useMemo(() => {
        if (filter === 'image') {
            return items.filter((item) => item.category === 'image');
        }
        if (filter === 'video') {
            return items.filter((item) => item.category === 'video' || item.category === 'youtube');
        }
        return items;
    }, [items, filter]);

    const filterTabs: { key: GalleryFilter; label: string; count: number }[] = [
        { key: 'all', label: 'All Media', count: counts.all },
        { key: 'image', label: 'Images', count: counts.images },
        { key: 'video', label: 'Videos', count: counts.videos },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter media gallery">
                    {filterTabs
                        .filter((tab) => tab.key === 'all' || tab.count > 0)
                        .map((tab) => {
                            const active = filter === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setFilter(tab.key)}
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
                                    <span>{tab.label}</span>
                                    <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                </div>
                <p className="text-xs text-slate-400">Klik item untuk memperbesar atau memutar video on-demand</p>
            </div>

            {filteredItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                    Tidak ada media pada kategori ini.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredItems.map((item) => {
                        const isVideo = item.category === 'video' || item.category === 'youtube';
                        const previewSrc = isVideo ? (item.posterUrl ?? '') : item.url;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onSelect(item)}
                                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-900/80 text-left backdrop-blur-md transition hover:border-white/25 hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                            >
                                <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                                    <MediaImage
                                        src={previewSrc}
                                        alt={item.title}
                                        lazy
                                        fallbackLabel={isVideo ? 'VIDEO' : 'IMG'}
                                        fallbackAccentHex={accentHex}
                                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                                    <span className="absolute top-2.5 right-2.5 rounded border border-white/15 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-slate-200 uppercase backdrop-blur-sm">
                                        {isVideo ? 'VIDEO' : 'IMAGE'}
                                    </span>

                                    {isVideo && (
                                        <span
                                            className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-slate-950/75 text-white shadow-lg backdrop-blur-sm transition group-hover:scale-110"
                                            style={{ borderColor: `${accentHex}88` }}
                                            aria-hidden="true"
                                        >
                                            <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-5 w-5">
                                                <path d="M8 5v14l11-7z" />
                                            </svg>
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-1 flex-col justify-between p-4">
                                    <div>
                                        <h3 className="line-clamp-1 text-sm font-semibold text-white group-hover:text-sky-200">
                                            {item.title}
                                        </h3>
                                        {item.caption && (
                                            <p className="mt-1 line-clamp-2 text-xs text-slate-400">{item.caption}</p>
                                        )}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
