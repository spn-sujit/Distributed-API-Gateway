import { NavLink } from 'react-router-dom';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
  }`;

export default function SidebarNav() {
  return (
    <aside className="border-b border-slate-200 bg-white px-5 py-5 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-4 lg:py-7">
      <NavLink to="/" className="flex items-center gap-3 px-2">
        <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
          R
        </span>
        <span>
          <span className="block text-sm font-semibold tracking-tight text-slate-950">Relayboard</span>
          <span className="block text-xs text-slate-500">API gateway</span>
        </span>
      </NavLink>

      <nav aria-label="Main navigation" className="mt-8 flex gap-2 lg:flex-col">
        <NavLink to="/" end className={linkClass}>Home</NavLink>
        <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
        <NavLink to="/projects" className={linkClass}>Projects</NavLink>
      </nav>

      <p className="mt-8 hidden px-3 text-xs leading-5 text-slate-400 lg:block">
        Project setup and gateway operations will appear here as they are implemented.
      </p>
    </aside>
  );
}
