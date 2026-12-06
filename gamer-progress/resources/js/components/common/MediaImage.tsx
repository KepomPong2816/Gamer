import { useState } from 'react';

interface MediaImageProps {
    src: string;
    alt: string;
    className?: string;
    lazy?: boolean;
    fallbackLabel?: string;
    fallbackAccentHex?: string;
}

/**
 * Renders an image with async decoding, optional lazy loading, and a tactical fallback on load error.
 */
export function MediaImage({
    src,
    alt,
    className = '',
    lazy = true,
    fallbackLabel,
    fallbackAccentHex = '#38BDF8',
}: MediaImageProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const hasFailed = !src || failedSrc === src;

    if (hasFailed) {
        const initials = (fallbackLabel ?? alt).trim().slice(0, 2).toUpperCase() || 'GP';
        return (
            <div
                role="img"
                aria-label={alt}
                className={`flex items-center justify-center bg-slate-900/90 text-xs font-semibold tracking-wider text-slate-300 select-none ${className}`}
                style={{
                    backgroundImage: `radial-gradient(circle at 30% 30%, ${fallbackAccentHex}24, transparent 70%)`,
                }}
            >
                <span
                    className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                    style={{
                        borderColor: `${fallbackAccentHex}44`,
                        color: fallbackAccentHex,
                    }}
                >
                    {initials}
                </span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading={lazy ? 'lazy' : 'eager'}
            decoding="async"
            onError={() => setFailedSrc(src)}
            className={className}
        />
    );
}
