import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">Page not found</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
        That route does not exist.
      </h1>
      <Link to="/" className="mt-5 inline-block text-sm font-semibold text-indigo-700 hover:text-indigo-900">
        Return home
      </Link>
    </main>
  );
}
