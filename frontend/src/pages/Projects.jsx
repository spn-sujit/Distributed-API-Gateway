import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

const setupSteps = [
  { number: '01', title: 'Create a project', detail: 'Give a group of APIs a clear home.' },
  { number: '02', title: 'Register a backend', detail: 'Set the server URL RouteX should reach.' },
  { number: '03', title: 'Configure access', detail: 'Set origins and keys for your project.' },
];

const projectParts = [
  { icon: 'layers', title: 'Ownership', detail: 'Keep related APIs together.' },
  { icon: 'server', title: 'Backend targets', detail: 'Map routes to services.' },
  { icon: 'shield', title: 'Gateway policy', detail: 'Manage access in context.' },
];

export default function Projects() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="rx-kicker">Workspace / registry</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-rx-ink sm:text-[2rem]">Projects</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-rx-muted">
            A project gives your API routes, backend targets, and gateway settings a shared home.
          </p>
        </div>
        <div className="flex flex-col items-start gap-1.5">
          <button
            type="button"
            disabled
            title="Project creation will be enabled when the Management Service is connected."
            className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-rx-line bg-rx-canvas px-3.5 py-2.5 text-sm font-semibold text-rx-muted"
          >
            <Icon name="plus" size={16} />
            Create project
          </button>
          <span className="pl-1 text-[10px] text-rx-muted">Management connection required</span>
        </div>
      </section>

      <section className="mt-7 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.7fr)]">
        <article className="rx-card overflow-hidden">
          <div className="grid min-h-[350px] lg:grid-cols-[minmax(0,1.05fr)_minmax(260px,0.95fr)]">
            <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-9 lg:py-12">
              <span className="inline-flex items-center gap-2 rounded-full border border-rx-line bg-rx-canvas px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.11em] text-rx-muted">
                <span className="size-1.5 rounded-full bg-rx-warning" />
                No project data connected
              </span>
              <h2 className="mt-5 max-w-md text-2xl font-semibold leading-tight tracking-[-0.045em] text-rx-ink sm:text-[1.8rem]">
                Start with one clear project.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-rx-muted">
                Project creation is not connected yet. Once enabled, you can group backend URLs and gateway settings here.
              </p>
              <Link to="/dashboard" className="mt-6 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-rx-accent transition hover:text-rx-accent-hover">
                Back to overview <Icon name="arrowRight" size={16} />
              </Link>
              <div className="mt-8 flex flex-wrap gap-2">
                {projectParts.map((part) => (
                  <span key={part.title} className="inline-flex items-center gap-1.5 rounded-lg border border-rx-line bg-rx-surface px-2.5 py-1.5 text-[10px] font-medium text-rx-muted">
                    <Icon name={part.icon} size={13} className="text-rx-accent" />
                    {part.title}
                  </span>
                ))}
              </div>
            </div>

            <div className="rx-dot-grid relative flex min-h-64 items-center justify-center border-t border-rx-line bg-rx-canvas p-5 lg:border-l lg:border-t-0">
              <div className="absolute left-1/2 top-1/2 h-px w-[68%] -translate-x-1/2 -translate-y-1/2 bg-rx-accent-soft" />
              <div className="relative grid w-full max-w-[330px] grid-cols-3 items-center gap-2">
                <div className="rounded-xl border border-rx-line bg-rx-surface p-3 text-center shadow-sm">
                  <span className="mx-auto grid size-8 place-items-center rounded-lg bg-rx-canvas text-rx-muted"><Icon name="activity" size={16} /></span>
                  <p className="mt-2 text-[10px] font-semibold text-rx-ink">Client</p>
                  <p className="mt-1 text-[9px] text-rx-muted">Request</p>
                </div>
                <div className="rounded-xl border border-rx-accent-soft bg-rx-surface p-3 text-center shadow-[0_6px_18px_-14px_rgba(79,70,229,0.3)]">
                  <span className="mx-auto grid size-8 place-items-center rounded-lg bg-rx-accent-soft text-rx-accent"><Icon name="route" size={16} /></span>
                  <p className="mt-2 text-[10px] font-semibold text-rx-accent">RouteX</p>
                  <p className="mt-1 text-[9px] text-rx-muted">Gateway</p>
                </div>
                <div className="rounded-xl border border-rx-line bg-rx-surface p-3 text-center shadow-sm">
                  <span className="mx-auto grid size-8 place-items-center rounded-lg bg-rx-canvas text-rx-muted"><Icon name="server" size={16} /></span>
                  <p className="mt-2 text-[10px] font-semibold text-rx-ink">Backend</p>
                  <p className="mt-1 text-[9px] text-rx-muted">Target</p>
                </div>
              </div>
              <span className="absolute bottom-4 left-5 rounded-md bg-rx-surface/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-rx-muted ring-1 ring-rx-line">
                API traffic path
              </span>
            </div>
          </div>
        </article>

        <aside className="rx-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="rx-kicker">Project setup</p>
              <h2 className="mt-2 text-base font-semibold tracking-tight text-rx-ink">Project setup</h2>
              <p className="mt-1 text-xs text-rx-muted">Registration steps</p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-rx-accent-soft text-rx-accent"><Icon name="layers" size={17} /></span>
          </div>
          <ol className="mt-5">
            {setupSteps.map((step, index) => (
              <li key={step.number} className={`relative flex gap-3 py-3 ${index < setupSteps.length - 1 ? 'border-b border-rx-line' : ''}`}>
                <span className="grid size-6 shrink-0 place-items-center rounded-full border border-rx-accent-soft bg-rx-accent-soft font-mono text-[9px] font-bold text-rx-accent">{step.number}</span>
                <div>
                  <h3 className="text-xs font-semibold text-rx-ink">{step.title}</h3>
                  <p className="mt-1 text-[11px] leading-5 text-rx-muted">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-xl bg-rx-canvas px-3 py-2.5 text-[11px] leading-5 text-rx-muted">
            Project data will load here after the Management Service is connected.
          </p>
        </aside>
      </section>
    </main>
  );
}
