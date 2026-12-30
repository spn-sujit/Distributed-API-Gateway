import { Link } from 'react-router-dom';

export default function Brand({ tagline = false }) {
  return (
    <Link to="/" aria-label="RouteX home" className="rx-focus-ring inline-flex items-center gap-2.5 rounded-lg">
      <span className="rx-brand-mark grid size-9 shrink-0 place-items-center rounded-[11px] bg-rx-accent shadow-[0_5px_12px_-7px_var(--color-rx-accent)]">
        <svg viewBox="0 0 24 24" fill="none" className="size-[21px]" aria-hidden="true">
          <path d="M5 6.5h5.3a3.4 3.4 0 0 1 3.4 3.4v4.2a3.4 3.4 0 0 0 3.4 3.4H19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M5 17.5h5.3a3.4 3.4 0 0 0 3.4-3.4V9.9a3.4 3.4 0 0 1 3.4-3.4H19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity=".58" />
          <circle cx="5" cy="6.5" r="1.5" fill="currentColor" />
          <circle cx="5" cy="17.5" r="1.5" fill="currentColor" />
          <circle cx="19" cy="6.5" r="1.5" fill="currentColor" />
          <circle cx="19" cy="17.5" r="1.5" fill="currentColor" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="rx-wordmark block text-[17px] font-bold text-rx-ink">RouteX</span>
        {tagline && (
          <span className="mt-0.5 block max-w-52 text-[10px] font-medium leading-4 text-rx-muted">Route infrastructure, made clear.</span>
        )}
      </span>
    </Link>
  );
}
