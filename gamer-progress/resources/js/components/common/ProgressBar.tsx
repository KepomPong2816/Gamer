interface ProgressBarProps {
    value: number;
    label?: string;
    showPercent?: boolean;
    accentHex?: string;
    size?: 'sm' | 'md' | 'lg';
}

/**
 * Accessible progress bar with clamped 0-100 width and tabular percentage display.
 */
export function ProgressBar({
    value,
    label,
    showPercent = true,
    accentHex = '#38BDF8',
    size = 'md',
}: ProgressBarProps) {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    const heightClass = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';

    return (
        <div className="w-full">
            {(label || showPercent) && (
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    {label ? <span className="font-medium text-slate-300">{label}</span> : <span />}
                    {showPercent && (
                        <span className="font-mono font-semibold text-slate-100 tabular-nums">{clamped}%</span>
                    )}
                </div>
            )}
            <div
                role="progressbar"
                aria-label={label ?? 'Progress'}
                aria-valuenow={clamped}
                aria-valuemin={0}
                aria-valuemax={100}
                className={`w-full overflow-hidden rounded-full bg-slate-800/90 ${heightClass}`}
            >
                <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out"
                    style={{
                        width: `${clamped}%`,
                        backgroundColor: accentHex,
                        boxShadow: `0 0 10px ${accentHex}55`,
                    }}
                />
            </div>
        </div>
    );
}
