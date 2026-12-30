import Icon from './Icon.jsx';
import { useTheme } from './ThemeProvider.jsx';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      className="grid size-9 shrink-0 place-items-center rounded-lg border border-rx-line bg-rx-surface text-rx-muted transition hover:border-rx-accent/40 hover:bg-rx-canvas hover:text-rx-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rx-accent"
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
    </button>
  );
}
