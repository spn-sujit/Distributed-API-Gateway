import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12 sm:px-10 sm:py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
        Distributed API Gateway
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
        Route your APIs through one gateway.
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
        Register a backend, manage its gateway settings, and get a clear view of your projects.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/projects"
          className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          View projects
        </Link>
        <Link
          to="/dashboard"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Open dashboard
        </Link>
      </div>
    </main>
  );
}
