import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-68px)] w-full max-w-[1440px] items-center px-5 py-12 sm:px-8 lg:px-10">
      <section className="max-w-xl">
        <p className="font-mono text-xs font-semibold text-rx-accent-hover">ROUTEX / 404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-rx-ink sm:text-4xl">This route isn’t here.</h1>
        <p className="mt-3 text-sm leading-6 text-rx-muted">
          The page may have moved, or the address may be mistyped. Return to your RouteX overview to continue.
        </p>
        <Link to="/dashboard" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-rx-accent px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-rx-accent-hover">
          Go to dashboard <Icon name="arrowRight" size={16} />
        </Link>
      </section>
    </main>
  );
}
