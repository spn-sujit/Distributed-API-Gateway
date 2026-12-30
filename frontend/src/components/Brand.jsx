import { Link } from 'react-router-dom';

export default function Brand({ tagline = false }) {
  return (
    <Link to="/" aria-label="RouteX home" className="inline-flex items-center gap-3 rounded-lg">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rx-accent text-white shadow-sm shadow-rx-accent-hover/10">
        <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
          <path d="M6 7h5.2a4 4 0 0 1 4 4v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M6 17h5.2a4 4 0 0 0 4-4v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="5" cy="7" r="2" fill="currentColor" />
          <circle cx="5" cy="17" r="2" fill="currentColor" />
          <circle cx="18" cy="12" r="2" fill="currentColor" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block text-[17px] font-semibold tracking-[-0.035em] text-rx-ink">RouteX</span>
        {tagline && (
          <span className="mt-0.5 block max-w-52 text-[11px] leading-4 text-rx-muted">
            Distributed API Gateway &amp; Traffic Management Platform
          </span>
        )}
      </span>
    </Link>
  );
}
