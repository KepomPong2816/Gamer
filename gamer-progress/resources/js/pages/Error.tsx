import { Head, Link, usePage } from '@inertiajs/react';
import { AppLayout } from '../layouts/AppLayout';
import type { ErrorPageProps, SharedProps } from '../types/game';

/**
 * Custom Inertia error page for 404 / 500 responses with quick navigation back to Dashboard or valid games.
 */
export default function Error({ error }: ErrorPageProps) {
    const { props } = usePage<SharedProps>();
    const isNotFound = error.status === 404;

    const headline = isNotFound ? 'Halaman atau Game Tidak Ditemukan' : 'Terjadi Kesalahan Server';
    const description = isNotFound
        ? 'Rute atau slug game yang Anda tuju tidak terdaftar dalam catalog Gamer Progress Tracker.'
        : 'Server mengalami kendala saat memproses permintaan ini. Silakan kembali ke Dashboard.';

    return (
        <AppLayout>
            <Head title={`${error.status} — Gamer Progress`} />

            <div className="flex min-h-[60vh] items-center justify-center py-10">
                <section className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900/85 p-6 text-center backdrop-blur-md sm:p-8">
                    <span className="inline-flex items-center rounded-full border border-red-500/30 bg-red-500/15 px-3 py-1 font-mono text-xs font-semibold text-red-300 tabular-nums">
                        HTTP {error.status}
                    </span>

                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">{headline}</h1>

                    <p className="mt-2 text-sm text-slate-300">{error.message || description}</p>
                    {error.message && <p className="mt-1 text-xs text-slate-400">{description}</p>}

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/"
                            prefetch
                            className="inline-flex items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/20 px-5 py-2.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-500/30 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                        >
                            ← Kembali ke Dashboard
                        </Link>
                    </div>

                    {props.navGames.length > 0 && (
                        <div className="mt-8 border-t border-white/10 pt-5">
                            <p className="mb-3 text-xs font-medium tracking-wider text-slate-400 uppercase">
                                Game Tersedia
                            </p>
                            <div className="flex flex-wrap justify-center gap-2">
                                {props.navGames.map((item) => (
                                    <Link
                                        key={item.slug}
                                        href={`/games/${item.slug}`}
                                        prefetch
                                        className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                                    >
                                        {item.shortName}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
