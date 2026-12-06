import { Link, usePage } from '@inertiajs/react';
import type { CSSProperties, ReactNode } from 'react';
import { MediaImage } from '../components/common/MediaImage';
import type { GameSlug, SharedProps } from '../types/game';

interface AppLayoutProps {
    children: ReactNode;
    activeSlug?: GameSlug;
    accentHex?: string;
}

/**
 * Persistent application shell with sticky navbar, responsive game switcher, and showcase footer.
 */
export function AppLayout({ children, activeSlug, accentHex = '#38BDF8' }: AppLayoutProps) {
    const { props, url } = usePage<SharedProps>();
    const isDashboardActive = !activeSlug && (url === '/' || url === '');

    return (
        <div
            className="tactical-grid-bg flex min-h-screen flex-col bg-slate-950 text-slate-50"
            style={{ '--accent-hex': accentHex } as CSSProperties}
        >
            <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        prefetch
                        className="group flex shrink-0 items-center gap-3 rounded-lg px-1.5 py-1 transition hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                    >
                        <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-900 font-mono text-xs font-bold tracking-tighter text-sky-400 shadow-inner"
                            style={{ borderColor: `${accentHex}55`, color: accentHex }}
                        >
                            GL
                        </span>
                        <div className="flex flex-col">
                            <span className="font-mono text-sm font-bold tracking-wider text-white">GAMER.LOG</span>
                            <span className="hidden text-[11px] text-slate-400 sm:block">{props.appName}</span>
                        </div>
                    </Link>

                    <nav aria-label="Primary game navigation" className="hidden items-center gap-1.5 md:flex">
                        <Link
                            href="/"
                            prefetch
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                isDashboardActive
                                    ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                                    : 'border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            Dashboard
                        </Link>

                        {props.navGames.map((item) => {
                            const isActive = activeSlug === item.slug || url.startsWith(`/games/${item.slug}`);
                            return (
                                <Link
                                    key={item.slug}
                                    href={`/games/${item.slug}`}
                                    prefetch
                                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                        isActive
                                            ? 'bg-slate-900 text-white shadow-sm'
                                            : 'border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5 hover:text-white'
                                    }`}
                                    style={
                                        isActive
                                            ? {
                                                  borderColor: `${item.accentColor}66`,
                                                  boxShadow: `0 0 0 1px ${item.accentColor}22`,
                                              }
                                            : undefined
                                    }
                                >
                                    <MediaImage
                                        src={item.iconUrl}
                                        alt={item.name}
                                        lazy={false}
                                        fallbackLabel={item.shortName}
                                        fallbackAccentHex={item.accentColor}
                                        className="h-4 w-4 shrink-0 rounded object-cover"
                                    />
                                    <span>{item.shortName}</span>
                                    <span
                                        className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] tabular-nums"
                                        style={{ color: item.accentColor }}
                                    >
                                        {item.completionPercent}%
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2 text-xs text-slate-400 md:hidden">
                        <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: accentHex }}
                            aria-hidden="true"
                        />
                        <span className="font-mono tabular-nums">{props.navGames.length} Titles</span>
                    </div>
                </div>

                <nav
                    aria-label="Mobile game switcher"
                    className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-white/5 px-4 py-2.5 md:hidden"
                >
                    <Link
                        href="/"
                        prefetch
                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                            isDashboardActive
                                ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                                : 'border-white/10 bg-slate-900/70 text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                    >
                        Dashboard
                    </Link>

                    {props.navGames.map((item) => {
                        const isActive = activeSlug === item.slug || url.startsWith(`/games/${item.slug}`);
                        return (
                            <Link
                                key={item.slug}
                                href={`/games/${item.slug}`}
                                prefetch
                                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                    isActive
                                        ? 'bg-slate-900 text-white'
                                        : 'border-white/10 bg-slate-900/70 text-slate-300 hover:border-white/25 hover:text-white'
                                }`}
                                style={
                                    isActive
                                        ? {
                                              borderColor: `${item.accentColor}88`,
                                              backgroundColor: `${item.accentColor}1a`,
                                          }
                                        : undefined
                                }
                            >
                                <MediaImage
                                    src={item.iconUrl}
                                    alt={item.name}
                                    lazy={false}
                                    fallbackLabel={item.shortName}
                                    fallbackAccentHex={item.accentColor}
                                    className="h-3.5 w-3.5 shrink-0 rounded-full object-cover"
                                />
                                <span>{item.shortName}</span>
                                <span
                                    className="font-mono text-[10px] tabular-nums"
                                    style={{ color: item.accentColor }}
                                >
                                    {item.completionPercent}%
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

            <footer className="border-t border-white/10 bg-slate-950/70">
                <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <p>
                        Hardcoded Progress Showcase • Last Updated:{' '}
                        <span className="font-mono text-slate-200 tabular-nums">{props.lastUpdated}</span>
                    </p>
                    <p className="font-mono text-slate-500">
                        {props.navGames.length} Tracked Titles • Inertia + React + Go
                    </p>
                </div>
            </footer>
        </div>
    );
}
