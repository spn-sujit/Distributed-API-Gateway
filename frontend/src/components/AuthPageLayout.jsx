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
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-rx-line bg-rx-surface px-5 py-6 text-rx-ink lg:flex xl:py-8">
        <Brand />

        <div className="relative z-10 mx-auto w-full max-w-[480px] py-16">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rx-accent">RouteX developer platform</p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-[-0.05em] text-rx-ink xl:text-[2.8rem]">
            Keep every API path understandable.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-rx-muted">
            Distributed API Gateway &amp; Traffic Management Platform
          </p>
          <div className="mt-9 rounded-xl border border-rx-line bg-rx-canvas p-4">
            <div className="flex items-center gap-3 text-xs text-rx-muted">
              <span className="grid size-7 place-items-center rounded-lg bg-rx-surface text-rx-accent ring-1 ring-rx-line"><Icon name="route" size={15} /></span>
              <span>Request enters</span>
              <Icon name="arrowRight" size={15} className="text-rx-accent" />
              <span className="font-semibold text-rx-ink">RouteX Gateway</span>
            </div>
            <div className="ml-[13px] mt-2 h-4 border-l border-dashed border-rx-line" />
            <div className="flex items-center gap-3 text-xs text-rx-muted">
              <span className="grid size-7 place-items-center rounded-lg bg-rx-surface text-rx-accent ring-1 ring-rx-line"><Icon name="server" size={15} /></span>
              <span>Forwarded to your backend</span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-rx-muted">RouteX · Infrastructure for developer teams</p>
        <div className="pointer-events-none absolute -bottom-24 -right-20 size-72 rounded-full border border-rx-accent/10" />
        <div className="pointer-events-none absolute -bottom-14 -right-10 size-52 rounded-full border border-rx-accent/10" />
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
