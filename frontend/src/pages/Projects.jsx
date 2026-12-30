import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@clerk/react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import RouteLoading from '../components/RouteLoading.jsx';
import managementApi from '../../utils/axios.js';

const setupSteps = [
  { number: '01', title: 'Create a project', detail: 'Give a group of APIs a clear home.' },
  { number: '02', title: 'Register a backend', detail: 'Set the server URL RouteX should reach.' },
  { number: '03', title: 'Configure access', detail: 'Set origins and keys for your project.' },
];

export default function Projects() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const projectRequestVersion = useRef(0);
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('loading');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  async function getAuthHeaders() {
    const token = await getToken();
    if (!token) throw new Error('Missing Clerk session token');
    return { Authorization: `Bearer ${token}` };
  }

  async function handleCreateProject(event) {
    event.preventDefault();
    const name = projectName.trim();
    if (!name) {
      setCreateError('Enter a project name.');
      return;
    }

    setIsCreating(true);
    setCreateError('');
    try {
      const response = await managementApi.post('/api/projects', { name }, { headers: await getAuthHeaders() });
      const createdProject = response.data.project;
      const refreshVersion = ++projectRequestVersion.current;
      if (createdProject) {
        setProjects((current) => [createdProject, ...current.filter((project) => project.id !== createdProject.id)]);
        setStatus('success');
      }
      setIsCreateOpen(false);
      setProjectName('');

      try {
        const refreshed = await managementApi.get('/api/projects', { headers: await getAuthHeaders() });
        if (refreshVersion === projectRequestVersion.current) {
          setProjects(refreshed.data.projects ?? []);
          setStatus('success');
        }
      } catch {
        // Keep the project returned by POST visible if the follow-up list refresh fails.
      }
    } catch {
      setCreateError('Could not create the project. Please try again.');
    } finally {
      setIsCreating(false);
    }
  }

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setStatus('error');
      return;
    }

    let cancelled = false;
    const requestVersion = ++projectRequestVersion.current;
    async function fetchProjects() {
      setStatus('loading');
      try {
        const response = await managementApi.get('/api/projects', { headers: await getAuthHeaders() });
        if (!cancelled && requestVersion === projectRequestVersion.current) {
          setProjects(response.data.projects ?? []);
          setStatus('success');
        }
      } catch {
        if (!cancelled && requestVersion === projectRequestVersion.current) setStatus('error');
      }
    }

    fetchProjects();
    return () => { cancelled = true; };
  }, [getToken, isLoaded, isSignedIn]);

  useEffect(() => {
    if (!isCreateOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isCreating) setIsCreateOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCreateOpen, isCreating]);

  return (
    <main className="rx-page-enter w-full px-5 py-8 sm:px-8 sm:py-10 lg:px-10 2xl:px-12">
      <section className="flex flex-col gap-5 border-b border-rx-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="rx-kicker">Control plane / registry</p>
          <h1 className="mt-2 text-[1.8rem] font-semibold leading-tight tracking-[-0.055em] text-rx-ink sm:text-[2.15rem]">Projects</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-rx-muted">A shared home for your API routes, backend targets, and gateway settings.</p>
        </div>
        <button
          type="button"
          onClick={() => { setCreateError(''); setIsCreateOpen(true); }}
          className="rx-focus-ring inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-rx-accent px-3.5 py-2.5 text-sm font-semibold text-rx-canvas shadow-[0_8px_18px_-12px_var(--color-rx-accent)] transition hover:-translate-y-0.5 hover:bg-rx-accent-hover"
        >
          <Icon name="plus" size={16} /> Create project
        </button>
      </section>

      <section className="mt-6 grid items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.65fr)]">
        <article className="rx-card overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rx-line px-5 py-4 sm:px-6">
            <div>
              <p className="rx-kicker">Workspace registry</p>
              <h2 className="mt-1.5 text-sm font-semibold text-rx-ink">Your projects</h2>
            </div>
            <span className="rounded-md border border-rx-line bg-rx-canvas px-2.5 py-1.5 font-mono text-[10px] font-medium text-rx-muted">
              {status === 'loading' ? 'SYNCING' : status === 'error' ? 'UNAVAILABLE' : `${projects.length} ${projects.length === 1 ? 'PROJECT' : 'PROJECTS'}`}
            </span>
          </header>

          {status === 'loading' ? (
            <div className="flex min-h-[288px] items-start px-5 py-6 sm:px-6">
              <RouteLoading label="Routing your project list..." />
            </div>
          ) : status === 'error' ? (
            <div role="alert" className="min-h-[288px] px-5 py-8 sm:px-6">
              <span className="grid size-10 place-items-center rounded-lg bg-rx-warning-soft text-rx-warning"><Icon name="activity" size={18} /></span>
              <h3 className="mt-4 text-sm font-semibold text-rx-ink">Could not load projects</h3>
              <p className="mt-1.5 text-xs leading-5 text-rx-muted">Check your connection and try opening the registry again.</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="flex min-h-[288px] flex-col items-center justify-center px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-xl bg-rx-accent-soft text-rx-accent"><Icon name="folder" size={20} /></span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-rx-ink">A clear route starts with a project.</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-rx-muted">Create a project to bring related APIs and their backend targets together.</p>
              <button type="button" onClick={() => { setCreateError(''); setIsCreateOpen(true); }} className="rx-focus-ring mt-5 inline-flex items-center gap-2 rounded-lg border border-rx-line bg-rx-surface px-3 py-2 text-xs font-semibold text-rx-ink transition hover:border-rx-accent/35 hover:bg-rx-canvas">
                <Icon name="plus" size={14} /> Create your first project
              </button>
            </div>
          ) : (
            <ul className="min-h-[288px] divide-y divide-rx-line px-4 sm:px-5">
              {projects.map((project) => (
                <li key={project.id} className="group flex items-center gap-3 py-4 sm:gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-rx-accent-soft text-rx-accent transition group-hover:bg-rx-accent group-hover:text-rx-canvas"><Icon name="layers" size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-rx-ink">{project.name}</h3>
                    <p className="mt-1 truncate font-mono text-[10px] text-rx-muted">/{project.slug}</p>
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-wide ${project.active ? 'bg-rx-success-soft text-rx-success' : 'bg-rx-canvas text-rx-muted'}`}>
                    <span className="size-1.5 rounded-full bg-current" /> {project.active ? 'Active' : 'Inactive'}
                  </span>
                  <Icon name="chevronRight" size={15} className="text-rx-muted/50 transition group-hover:translate-x-0.5 group-hover:text-rx-accent" />
                </li>
              ))}
            </ul>
          )}
        </article>

        <aside className="rx-card overflow-hidden">
          <header className="border-b border-rx-line px-5 py-4">
            <p className="rx-kicker">Setup path</p>
            <h2 className="mt-1.5 text-sm font-semibold text-rx-ink">From project to traffic</h2>
          </header>
          <ol className="px-5 py-1">
            {setupSteps.map((step, index) => (
              <li key={step.number} className={`relative flex gap-3 py-4 ${index < setupSteps.length - 1 ? 'border-b border-rx-line' : ''}`}>
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-rx-canvas font-mono text-[10px] font-semibold text-rx-accent ring-1 ring-rx-line">{step.number}</span>
                <div>
                  <h3 className="text-xs font-semibold text-rx-ink">{step.title}</h3>
                  <p className="mt-1 text-[11px] leading-5 text-rx-muted">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mx-5 mb-5 rounded-lg bg-rx-canvas px-3 py-3 text-[10px] leading-5 text-rx-muted">
            Project settings stay organized around the services they route.
          </div>
        </aside>
      </section>

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-rx-ink/45 px-4 py-6 backdrop-blur-[3px]" onMouseDown={(event) => { if (event.target === event.currentTarget && !isCreating) setIsCreateOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="create-project-title" className="rx-page-enter w-full max-w-md rounded-xl border border-rx-line bg-rx-surface p-5 shadow-[0_28px_90px_-34px_rgba(8,12,7,0.48)] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="rx-kicker">Workspace / new resource</p>
                <h2 id="create-project-title" className="mt-2 text-lg font-semibold tracking-tight text-rx-ink">Create a project</h2>
                <p className="mt-1 text-sm text-rx-muted">Choose a name for your project.</p>
              </div>
              <button type="button" aria-label="Close dialog" disabled={isCreating} onClick={() => setIsCreateOpen(false)} className="rounded-md p-2 text-rx-muted transition hover:bg-rx-canvas hover:text-rx-ink disabled:opacity-50">
                <Icon name="close" size={17} />
              </button>
            </div>
            <form className="mt-5" onSubmit={handleCreateProject}>
              <label htmlFor="project-name" className="text-xs font-semibold text-rx-ink">Project name</label>
              <input id="project-name" autoFocus maxLength={120} value={projectName} onChange={(event) => { setProjectName(event.target.value); if (createError) setCreateError(''); }} placeholder="e.g. Customer API" aria-invalid={Boolean(createError)} aria-describedby={createError ? 'project-create-error' : undefined} className="mt-2 w-full rounded-lg border border-rx-line bg-rx-canvas px-3.5 py-3 text-sm text-rx-ink outline-none transition placeholder:text-rx-muted focus:border-rx-accent focus:ring-2 focus:ring-rx-accent-soft" />
              {createError && <p id="project-create-error" role="alert" className="mt-2 text-xs text-rx-warning">{createError}</p>}
              <div className="mt-6 flex justify-end gap-2">
                <button type="button" disabled={isCreating} onClick={() => setIsCreateOpen(false)} className="rounded-lg border border-rx-line px-3.5 py-2.5 text-sm font-semibold text-rx-muted transition hover:bg-rx-canvas disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={isCreating} className="inline-flex min-w-[132px] items-center justify-center gap-2 rounded-lg bg-rx-accent px-3.5 py-2.5 text-sm font-semibold text-rx-canvas transition hover:bg-rx-accent-hover disabled:cursor-wait disabled:opacity-60">{isCreating ? <RouteLoading compact inverse label="Creating" /> : 'Create project'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
