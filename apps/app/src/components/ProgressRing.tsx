/**
 * A ring that fills up to `value` percent, with the percentage in its centre. The circle's
 * pathLength is 100, so the dash is the percentage itself, whatever the size; the size and the
 * colours come from the className and the theme's stroke tokens.
 */
export function ProgressRing({ value, label, className }: { value: number; label: string; className?: string }) {
  const pct = Math.min(Math.max(Math.round(value), 0), 100);
  return (
    <div
      role="img"
      aria-label={`${pct} % ${label}`}
      data-slot="progress-ring"
      className={`relative size-62 shrink-0${className ? ` ${className}` : ''}`}
    >
      <svg viewBox="0 0 40 40" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r="17" pathLength={100} fill="none" strokeWidth="4" className="stroke-line" />
        <circle
          cx="20"
          cy="20"
          r="17"
          pathLength={100}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${pct} 100`}
          className="stroke-success motion-safe:transition-[stroke-dasharray] motion-safe:duration-slower motion-safe:ease-emphasized"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className="text-headline font-semibold text-ink tabular-nums leading-none">{pct} %</span>
        <span className="text-xs text-ink-muted mt-1">{label}</span>
      </div>
    </div>
  );
}
