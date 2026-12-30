import { useUser } from '@clerk/react';
import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import DeveloperMenu from '../components/DeveloperMenu.jsx';
import Icon from '../components/Icon.jsx';
import RouteLoading from '../components/RouteLoading.jsx';
import RouteTopologyScene from '../components/RouteTopologyScene.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

const platformAreas = [
  {
    icon: 'route',
    title: 'A clear path for every API',
    description: 'Bring project setup and backend targets into one place before traffic reaches your services.',
  },
  {
    icon: 'shield',
    title: 'Traffic policy, made visible',
    description: 'Keep origins, access keys, and traffic controls close to the APIs they protect.',
  },
  {
    icon: 'chart',
    title: 'Operational context in view',
    description: 'Give developers one workspace for service health, request activity, and gateway configuration.',
  },
];

function GatewayPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[570px]">
      <div className="rx-card relative overflow-hidden rounded-[1.2rem] shadow-[0_30px_90px_-52px_rgba(17,22,12,0.4)]">
        <div className="flex items-center gap-3 border-b border-rx-line px-5 py-4 sm:px-6">
          <span className="grid size-9 place-items-center rounded-xl bg-rx-accent-soft text-rx-accent">
            <Icon name="route" size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold text-rx-ink">Distributed route topology</p>
            <p className="mt-0.5 text-[11px] text-rx-muted">Gateway routing across API services</p>
          </div>
        </div>

        <div className="rx-topology-stage relative h-[190px] overflow-hidden border-b border-rx-line sm:h-[220px]">
          <RouteTopologyScene />
          <span className="rx-scene-label absolute left-5 top-[42%] hidden rounded-md border bg-rx-surface/85 px-2 py-1 text-[9px] font-semibold tracking-[0.13em] text-rx-muted shadow-sm sm:block">
            CLIENTS
          </span>
          <span className="rx-scene-label absolute right-5 top-[27%] hidden rounded-md border bg-rx-surface/85 px-2 py-1 text-[9px] font-semibold tracking-[0.13em] text-rx-accent shadow-sm sm:block">
            API SERVICES
          </span>
          <span className="rx-scene-label absolute right-5 bottom-[18%] hidden rounded-md border bg-rx-surface/85 px-2 py-1 text-[9px] font-semibold tracking-[0.13em] text-rx-muted shadow-sm sm:block">
            BACKEND TARGETS
          </span>
          <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-mono text-[9px] font-semibold tracking-[0.13em] text-[#dce9c4]/75">
            CLIENTS / GATEWAY / SERVICES
          </div>
        </div>

        <div className="px-5 py-6 sm:px-6 sm:py-7">
          <div className="grid grid-cols-[1fr_24px_1fr_24px_1fr] items-center gap-1 sm:gap-2">
            <div className="rounded-xl border border-rx-line bg-rx-canvas/55 p-3 sm:p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-rx-muted">Client</p>
              <p className="mt-2 truncate text-xs font-semibold text-rx-ink">Application</p>
              <p className="mt-1 text-[10px] text-rx-muted">Request source</p>
            </div>
            <Icon name="arrowRight" size={16} className="mx-auto text-rx-accent" />
            <div className="rounded-xl border border-rx-accent/20 bg-rx-accent-soft/70 p-3 sm:p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-rx-accent">Gateway</p>
              <p className="mt-2 truncate text-xs font-semibold text-rx-ink">RouteX</p>
              <p className="mt-1 text-[10px] text-rx-muted">:4100</p>
            </div>
            <Icon name="arrowRight" size={16} className="mx-auto text-rx-accent" />
            <div className="rounded-xl border border-rx-line bg-rx-canvas/55 p-3 sm:p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-rx-muted">Backend</p>
              <p className="mt-2 truncate text-xs font-semibold text-rx-ink">API service</p>
              <p className="mt-1 text-[10px] text-rx-muted">Registered target</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-rx-line pt-4 text-[11px]">
            <span className="font-medium text-rx-muted">Traffic path</span>
            <span className="font-semibold text-rx-ink">Client / Gateway / API service</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function HomeNavigation() {
  const { isLoaded, isSignedIn } = useUser();

  return (
    <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-5">
      <a href="#platform" className="hidden text-sm font-medium text-rx-muted transition hover:text-rx-ink sm:inline">
        Platform
      </a>
      <ThemeToggle />
      {!isLoaded ? (
        <RouteLoading compact label="" ariaLabel="Loading account" />
      ) : isSignedIn ? (
        <>
          <Link to="/dashboard" className="rounded-lg px-2.5 py-2 text-sm font-semibold text-rx-ink transition hover:bg-rx-canvas sm:px-3">
            Dashboard
          </Link>
          <DeveloperMenu showCompactName showSignInWhenSignedOut={false} />
        </>
      ) : (
        <>
          <Link to="/sign-in" className="rounded-lg px-3 py-2 text-sm font-semibold text-rx-ink transition hover:bg-rx-canvas">
            Sign in
          </Link>
          <Link to="/sign-up" className="rounded-lg bg-rx-accent px-3.5 py-2.5 text-sm font-semibold text-rx-canvas shadow-sm transition hover:bg-rx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rx-accent">
            Get started
          </Link>
        </>
      )}
    </nav>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-rx-canvas">
      <header className="sticky top-0 z-30 border-b border-rx-line/80 bg-rx-canvas/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <Brand />
          <HomeNavigation />
        </div>
      </header>

      <main>
        <section className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="rx-hero-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[660px] opacity-60" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-52 top-20 -z-10 size-[610px] rounded-full bg-rx-accent/5 blur-3xl" />
          <div className="mx-auto grid max-w-[1440px] items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-10 lg:py-24">
          <div className="rx-page-enter max-w-[610px]">
            <div className="inline-flex items-center gap-2 rounded-md border border-rx-line bg-rx-surface/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.04em] text-rx-muted shadow-sm">
              <span className="size-1.5 rounded-full bg-rx-accent" />
              ROUTEX / GATEWAY INFRASTRUCTURE
            </div>
            <h1 className="mt-7 max-w-[650px] text-[2.8rem] font-semibold leading-[1.02] tracking-[-0.065em] text-rx-ink sm:text-6xl lg:text-[4.25rem]">
              Infrastructure for the <span className="text-rx-accent">path between.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-rx-muted sm:text-[17px] sm:leading-8">
              One considered control plane for API routes, backend targets, and the policies that shape every request.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/sign-up" className="rx-focus-ring inline-flex items-center gap-2 rounded-lg bg-rx-accent px-4 py-3 text-sm font-semibold text-rx-canvas shadow-[0_8px_18px_-11px_var(--color-rx-accent)] transition hover:-translate-y-0.5 hover:bg-rx-accent-hover">
                Open your workspace
                <Icon name="arrowRight" size={16} />
              </Link>
              <Link to="/dashboard" className="rx-focus-ring inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-rx-ink transition hover:bg-rx-surface">
                Explore the workspace <Icon name="arrowRight" size={15} className="text-rx-muted" />
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-rx-line pt-4 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-rx-muted">
              <span className="inline-flex items-center gap-2"><Icon name="check" size={14} className="text-rx-success" /> Project-aware routing</span>
              <span className="inline-flex items-center gap-2"><Icon name="check" size={14} className="text-rx-success" /> Independent services</span>
            </div>
          </div>
          <div className="rx-rise-in rx-stagger-1"><GatewayPreview /></div>
          </div>
        </section>

        <section id="platform" className="border-y border-rx-line bg-rx-surface">
          <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
            <div className="max-w-2xl">
              <p className="rx-kicker">A clearer control plane</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.05em] text-rx-ink sm:text-3xl">
                Make the traffic path legible.
              </h2>
              <p className="mt-3 text-sm leading-6 text-rx-muted sm:text-base">
                RouteX brings the pieces of API traffic management together without hiding how your services connect.
              </p>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {platformAreas.map((area, index) => (
                <article key={area.title} className={`rx-card rx-card-lift p-5 sm:p-6 ${index ? 'rx-rise-in' : ''} rx-stagger-${index}`}>
                  <span className="grid size-10 place-items-center rounded-lg bg-rx-accent-soft text-rx-accent">
                    <Icon name={area.icon} size={19} />
                  </span>
                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-rx-muted">0{index + 1}</p>
                  <h3 className="mt-2 text-base font-semibold tracking-tight text-rx-ink">{area.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-rx-muted">{area.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-7 text-xs text-rx-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <Brand />
        <p className="font-mono text-[10px] uppercase tracking-[0.05em]">Distributed routing, made understandable.</p>
      </footer>
    </div>
  );
}
