import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

const localServices = [
  { name: 'Management Service', port: ':5000', icon: 'layers', detail: 'Project registry' },
  { name: 'API Gateway', port: ':4100', icon: 'route', detail: 'Traffic entry point' },
  { name: 'Backend Service 1', port: ':5001', icon: 'server', detail: 'Backend target' },
  { name: 'Backend Service 2', port: ':5003', icon: 'server', detail: 'Backend target' },
];

function EmptyState({ icon, title, description }) {
  return (
    <div className="flex min-h-[196px] flex-col items-start justify-center px-5 py-8 sm:px-6">
      <span className="grid size-10 place-items-center rounded-lg bg-rx-canvas text-rx-muted ring-1 ring-rx-line">
        <Icon name={icon} size={18} />
      </span>
      <h3 className="mt-4 text-sm font-semibold tracking-tight text-rx-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-xs leading-5 text-rx-muted">{description}</p>
    </div>
  );
}

function TrafficOverview() {
  return (
    <article className="rx-card overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-rx-line px-5 py-4 sm:px-6">
        <div>
          <p className="rx-kicker">Observability</p>
          <h2 className="mt-1.5 text-sm font-semibold text-rx-ink">Traffic overview</h2>
        </div>
        <span className="rounded-md border border-rx-line bg-rx-canvas px-2 py-1 font-mono text-[9px] font-medium uppercase tracking-wide text-rx-muted">Not connected</span>
      </div>
      <EmptyState icon="chart" title="Traffic analytics are not connected" description="Request volume and performance will appear here once gateway analytics are wired up." />
    </article>
  );
}

function ServiceConfiguration() {
  return (
    <article className="rx-card overflow-hidden">
      <div className="border-b border-rx-line px-5 py-4 sm:px-6">
        <p className="rx-kicker">Local environment</p>
        <h2 className="mt-1.5 text-sm font-semibold text-rx-ink">Service endpoints</h2>
      </div>
      <ul className="divide-y divide-rx-line px-5 sm:px-6">
        {localServices.map((service, index) => (
          <li key={service.name} className="flex items-center gap-3 py-3.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-rx-canvas text-rx-muted ring-1 ring-rx-line">
              <Icon name={service.icon} size={15} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-rx-ink">{service.name}</span>
              <span className="mt-0.5 block text-[10px] text-rx-muted">{service.detail}</span>
            </span>
            <code className="rounded-md bg-rx-canvas px-2 py-1 font-mono text-[10px] text-rx-muted ring-1 ring-rx-line">{service.port}</code>
            <span className="sr-only">Endpoint {index + 1} of {localServices.length}</span>
          </li>
        ))}
      </ul>
      <p className="mx-5 mb-5 rounded-lg bg-rx-canvas px-3 py-2.5 text-[10px] leading-5 text-rx-muted sm:mx-6">
        Ports describe the local setup. Live service health is not connected.
      </p>
    </article>
  );
}

function RequestActivity() {
  return (
    <article className="rx-card overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-rx-line px-5 py-4 sm:px-6">
        <div>
          <p className="rx-kicker">Gateway</p>
          <h2 className="mt-1.5 text-sm font-semibold text-rx-ink">Request activity</h2>
        </div>
        <span className="grid size-8 place-items-center rounded-lg bg-rx-canvas text-rx-muted ring-1 ring-rx-line"><Icon name="activity" size={15} /></span>
      </div>
      <EmptyState icon="route" title="No request traces available" description="Request logging is not connected yet, so there is no activity to show." />
    </article>
  );
}

function ProjectsCard() {
  return (
    <article className="rx-card rx-card-lift relative isolate flex min-h-[250px] flex-col justify-between overflow-hidden p-5 sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 -z-10 size-56 rounded-full border border-rx-accent/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-9 -top-12 -z-10 size-40 rounded-full border border-rx-accent/10" />
      <div>
        <span className="grid size-9 place-items-center rounded-lg bg-rx-accent-soft text-rx-accent"><Icon name="route" size={17} /></span>
        <p className="mt-5 rx-kicker">Workspace registry</p>
        <h2 className="mt-2 text-lg font-semibold tracking-[-0.035em] text-rx-ink">Projects</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-rx-muted">Group API routes, backend targets, and gateway settings around a shared project.</p>
      </div>
      <Link to="/projects" className="rx-focus-ring mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-rx-accent px-3 py-2 text-xs font-semibold text-rx-canvas transition hover:bg-rx-accent-hover">
        Open project registry <Icon name="arrowRight" size={14} />
      </Link>
    </article>
  );
}

export default function Dashboard() {
  return (
    <main className="rx-page-enter w-full px-5 py-8 sm:px-8 sm:py-10 lg:px-10 2xl:px-12">
      <section className="flex flex-col gap-5 border-b border-rx-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="rx-kicker">Control plane / overview</p>
          <h1 className="mt-2 text-[1.8rem] font-semibold leading-tight tracking-[-0.055em] text-rx-ink sm:text-[2.15rem]">Workspace overview</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-rx-muted">A clear view of your projects, local services, and gateway activity.</p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-md border border-rx-line bg-rx-surface px-2.5 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-rx-muted">
          <span className="size-2 rounded-full bg-rx-success" />
          Local workspace
        </div>
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
        <TrafficOverview />
        <ServiceConfiguration />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
        <RequestActivity />
        <ProjectsCard />
      </section>
    </main>
  );
}
