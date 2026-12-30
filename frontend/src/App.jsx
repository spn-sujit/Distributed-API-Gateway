import { useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import AuthPageLayout from './components/AuthPageLayout.jsx';
import DeveloperMenu from './components/DeveloperMenu.jsx';
import Icon from './components/Icon.jsx';
import SidebarNav from './components/SidebarNav.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Projects from './pages/Projects.jsx';
import SignIn from './pages/SignIn.jsx';
import SignUp from './pages/SignUp.jsx';
import './App.css';

function WorkspaceLayout() {
  const { pathname } = useLocation();
  const section = pathname === '/projects' ? 'Projects' : 'Overview';

  return (
    <div className="min-h-screen bg-rx-canvas">
      <SidebarNav />
      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-rx-line bg-rx-surface/95 px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-[10px] font-bold uppercase tracking-[0.14em] text-rx-muted sm:block">RouteX</span>
            <Icon name="chevronRight" size={14} className="text-rx-line" />
            <span className="text-rx-muted">Workspace</span>
            <Icon name="chevronRight" size={14} className="text-rx-line" />
            <span className="font-semibold text-rx-ink">{section}</span>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-4">
            <span className="hidden items-center gap-2 rounded-full border border-rx-line bg-rx-canvas px-2.5 py-1.5 text-[11px] font-medium text-rx-muted sm:inline-flex">
              <span className="size-1.5 rounded-full bg-rx-success" />
              Local environment
            </span>
            <ThemeToggle />
            <DeveloperMenu />
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = pathname.startsWith('/sign-in')
      ? 'Sign In'
      : pathname.startsWith('/sign-up')
        ? 'Sign Up'
        : pathname === '/dashboard'
          ? 'Dashboard'
          : pathname === '/projects'
            ? 'Projects'
            : pathname === '/'
              ? 'Home'
              : 'Not Found';

    document.title = `${page} | RouteX`;
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/sign-in/*" element={<AuthPageLayout mode="sign-in"><SignIn /></AuthPageLayout>} />
      <Route path="/sign-up/*" element={<AuthPageLayout mode="sign-up"><SignUp /></AuthPageLayout>} />
      <Route element={<WorkspaceLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
