export default function RouteLoading({ label = 'Loading', ariaLabel, compact = false, inverse = false, className = '' }) {
  return (
    <span role="status" aria-label={ariaLabel || label} className={`rx-route-loading ${compact ? 'rx-route-loading-compact' : ''} ${inverse ? 'rx-route-loading-on-accent' : ''} ${className}`}>
      <span className="rx-route-track" aria-hidden="true">
        <span className="rx-route-line" />
        <span className="rx-route-node rx-route-node-start" />
        <span className="rx-route-gateway"><span /></span>
        <span className="rx-route-node rx-route-node-end" />
        <span className="rx-route-packet" />
      </span>
      {label && <span aria-hidden="true">{label}</span>}
    </span>
  );
}
