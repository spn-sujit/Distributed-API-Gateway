import { Link, NavLink } from 'react-router-dom';
import Brand from './Brand.jsx';
import Icon from './Icon.jsx';

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: 'dashboard' },
  { to: '/projects', label: 'Projects', icon: 'folder' },
];

export default function SidebarNav() {
  return (
    <aside className="flex w-full flex-col border-b border-rx-line bg-rx-surface px-4 py-4 lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:w-64 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
      <div className="flex items-center justify-between">
        <Brand />
      </div>

      <div className="mt-7 hidden items-center gap-3 rounded-xl border border-rx-line bg-rx-canvas px-3 py-3 lg:flex">
        <span className="grid size-8 place-items-center rounded-lg bg-rx-surface text-rx-muted shadow-sm ring-1 ring-rx-line">
          <Icon name="layers" size={16} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-medium uppercase tracking-[0.1em] text-rx-muted">
            Workspace
          </span>
          <span className="mt-0.5 block truncate text-sm font-semibold text-rx-ink">
            Local development
          </span>
        </span>
        <Icon name="chevronDown" size={15} className="text-rx-muted" />
      </div>

      <div className="mt-5 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-rx-muted lg:block">
        Workspace
      </div>
      <nav aria-label="Workspace navigation" className="mt-3 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `group flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                ? 'rx-nav-active bg-rx-accent-soft text-rx-accent'
                  : 'text-rx-muted hover:bg-rx-canvas hover:text-rx-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon name={item.icon} size={17} className={isActive ? 'text-rx-accent' : 'text-rx-muted'} />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5 hidden flex-1 lg:block" />

      <div className="mt-4 hidden rounded-xl border border-rx-line bg-rx-canvas p-3.5 lg:block">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-rx-success" />
          <span className="text-xs font-semibold text-rx-ink">Development environment</span>
        </div>
        <p className="mt-2 text-xs leading-5 text-rx-muted">
          Add a project to start organizing your APIs.
        </p>
      </div>

      <Link
        to="/"
        className="mt-2 hidden items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rx-muted hover:bg-rx-canvas hover:text-rx-ink lg:flex"
      >
        <Icon name="external" size={15} />
        RouteX home
      </Link>
    </aside>
  );
}
