import Brand from './Brand.jsx';
import Icon from './Icon.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function AuthPageLayout({ children, mode = 'sign-in' }) {
  const isSignUp = mode === 'sign-up';

  return (
    <main className="relative min-h-screen bg-rx-canvas lg:grid lg:grid-cols-[minmax(390px,0.92fr)_minmax(460px,1.08fr)]">
      <div className="absolute right-4 top-4 z-30">
        <ThemeToggle />
      </div>
      <section className="rx-auth-aside relative hidden flex-col justify-between overflow-hidden border-r border-rx-line px-8 py-7 text-rx-ink lg:flex xl:px-12 xl:py-9">
        <div className="relative z-10"><Brand /></div>

        <div className="relative z-10 mx-auto w-full max-w-[480px] py-16">
          <p className="rx-kicker">RouteX / Developer platform</p>
          <h1 className="mt-4 text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.06em] text-rx-ink xl:text-[3.15rem]">
            A clearer way through your infrastructure.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-rx-muted">
            Bring routes, services, and gateway policy into one deliberate workspace.
          </p>
          <div className="rx-card mt-9 overflow-hidden">
            <div className="flex items-center justify-between border-b border-rx-line px-4 py-3">
              <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-rx-muted">Request path</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] text-rx-success"><span className="size-1.5 rounded-full bg-rx-success" /> ROUTED</span>
            </div>
            <div className="relative grid grid-cols-[1fr_28px_1fr_28px_1fr] items-center gap-1 px-3 py-5 sm:px-4">
              <div className="text-center"><span className="mx-auto grid size-8 place-items-center rounded-lg bg-rx-canvas text-rx-muted"><Icon name="activity" size={15} /></span><span className="mt-2 block text-[9px] font-semibold text-rx-ink">Client</span></div>
              <Icon name="arrowRight" size={14} className="mx-auto text-rx-accent" />
              <div className="text-center"><span className="mx-auto grid size-8 place-items-center rounded-lg bg-rx-accent text-rx-canvas"><Icon name="route" size={15} /></span><span className="mt-2 block text-[9px] font-semibold text-rx-accent">Gateway</span></div>
              <Icon name="arrowRight" size={14} className="mx-auto text-rx-accent" />
              <div className="text-center"><span className="mx-auto grid size-8 place-items-center rounded-lg bg-rx-canvas text-rx-muted"><Icon name="server" size={15} /></span><span className="mt-2 block text-[9px] font-semibold text-rx-ink">Backend</span></div>
            </div>
          </div>
        </div>

        <p className="relative z-10 font-mono text-[9px] uppercase tracking-[0.08em] text-rx-muted">Infrastructure, in a clearer line.</p>
        <div className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full border border-rx-accent/10" />
        <div className="pointer-events-none absolute -bottom-16 -right-8 size-56 rounded-full border border-rx-accent/10" />
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 lg:hidden">
            <Brand tagline />
          </div>
          <div className="mb-6">
            <p className="rx-kicker">Developer access</p>
            <p className="mt-2 text-sm leading-6 text-rx-muted">
              {isSignUp
                ? 'Create an account for your RouteX developer workspace.'
                : 'Continue to your RouteX developer workspace.'}
            </p>
          </div>
          <div className="flex justify-center">{children}</div>
          <p className="mt-7 text-center text-[11px] leading-5 text-rx-muted">
            {isSignUp ? 'Manage your API projects in one workspace.' : 'Your API infrastructure, in one clear view.'}
          </p>
        </div>
      </section>
    </main>
  );
}
