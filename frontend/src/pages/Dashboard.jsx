import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

const localServices = [
  { name: 'Management Service', port: ':5000', icon: 'layers' },
  { name: 'API Gateway', port: ':4100', icon: 'route' },
  { name: 'Backend Service 1', port: ':5001', icon: 'server' },
  { name: 'Backend Service 2', port: ':5003', icon: 'server' },
];

function EmptyState({ icon, title, description }) {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center px-5 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-2xl bg-rx-accent-soft text-rx-accent">
        <Icon name={icon} size={19} />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-rx-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-xs leading-5 text-rx-muted">{description}</p>
    </div>
  );
}

function TrafficOverview() {
  return (
    <article className="rx-card overflow-hidden">
      <div className="border-b border-rx-line px-5 py-4 sm:px-6">
        <h2 className="text-sm font-semibold text-rx-ink">Traffic overview</h2>
        <p className="mt-1 text-xs text-rx-muted">Request analytics for your gateway</p>
      </div>
      <EmptyState
        icon="chart"
        title="Traffic analytics are not connected yet"
        description="Request volume and performance will appear here after gateway analytics are wired up."
      />
    </article>
  );
}

function ServiceConfiguration() {
  return (
    <article className="rx-card p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-sm font-semibold text-rx-ink">Local service ports</h2>
          <p className="mt-1 text-xs text-rx-muted">Configured RouteX services</p>
        </div>
        <span className="grid size-8 place-items-center rounded-lg bg-rx-canvas text-rx-muted">
          <Icon name="server" size={16} />
        </span>
      </div>
      <div className="mt-5 space-y-2">
        {localServices.map((service) => (
          <div key={service.name} className="flex items-center justify-between gap-3 rounded-xl border border-rx-line bg-rx-canvas/55 px-3 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-rx-surface text-rx-muted ring-1 ring-rx-line">
                <Icon name={service.icon} size={15} />
              </span>
              <span className="truncate text-xs font-medium text-rx-ink">{service.name}</span>
            </div>
            <code className="shrink-0 rounded-md bg-rx-surface px-2 py-1 text-[10px] font-medium text-rx-muted ring-1 ring-rx-line">{service.port}</code>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-xl bg-rx-canvas px-3 py-3 text-[11px] leading-5 text-rx-muted">
        Ports describe the local setup. Live service health is not connected.
      </p>
    </article>
  );
}

function RequestActivity() {
  return (
    <article className="rx-card overflow-hidden">
      <div className="border-b border-rx-line px-5 py-4 sm:px-6">
        <h2 className="text-sm font-semibold text-rx-ink">Request activity</h2>
        <p className="mt-1 text-xs text-rx-muted">Recent requests through the gateway</p>
      </div>
      <EmptyState
        icon="activity"
        title="No request traces available"
        description="Request logging is not connected yet, so there is no activity to show."
      />
    </article>
  );
}

function ProjectsCard() {
  return (
    <article className="rx-card flex min-h-[250px] flex-col justify-between bg-rx-accent-soft/65 p-5 sm:p-6">
      <div>
        <span className="grid size-9 place-items-center rounded-xl bg-rx-surface text-rx-accent ring-1 ring-rx-accent-soft">
          <Icon name="route" size={17} />
        </span>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-rx-accent">Workspace</p>
        <h2 className="mt-2 text-lg font-semibold tracking-[-0.03em] text-rx-ink">Projects</h2>
        <p className="mt-2 text-sm leading-6 text-rx-muted">View the project registry and its current connection status.</p>
      </div>
      <Link to="/projects" className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-rx-surface px-3 py-2 text-xs font-semibold text-rx-accent shadow-sm ring-1 ring-rx-line transition hover:text-rx-accent-hover">
        Open projects <Icon name="arrowRight" size={15} />
      </Link>
    </article>
  );
}

export default function Dashboard() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
      <section>
        <p className="rx-kicker">RouteX / workspace</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-rx-ink sm:text-[2rem]">Dashboard</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-rx-muted">
          Distributed API Gateway &amp; Traffic Management Platform
        </p>
      </section>

      <section className="mt-7 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <TrafficOverview />
        <ServiceConfiguration />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <RequestActivity />
        <ProjectsCard />
      </section>
    </main>
  );
}
