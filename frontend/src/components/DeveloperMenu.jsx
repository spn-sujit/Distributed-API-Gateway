import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useClerk, useUser } from '@clerk/react';
import Icon from './Icon.jsx';

export default function DeveloperMenu({ showCompactName = false, showSignInWhenSignedOut = true }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const clerk = useClerk();
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isLoaded) {
    return <span className="size-9 animate-pulse rounded-full bg-rx-canvas" aria-label="Loading developer account" />;
  }

  if (!isSignedIn || !user) {
    if (!showSignInWhenSignedOut) return null;
    return (
      <Link
        to="/sign-in"
        className="rounded-lg bg-rx-accent px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rx-accent"
      >
        Developer sign in
      </Link>
    );
  }

  const email = user.primaryEmailAddress?.emailAddress
    || user.emailAddresses[0]?.emailAddress
    || 'Email unavailable';
  const name = user.fullName
    || user.username
    || email.split('@')[0]
    || 'Developer';

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError('');
    try {
      await clerk.signOut({ redirectUrl: '/' });
    } catch {
      setSignOutError('Sign out did not complete. Please try again.');
      setIsSigningOut(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`Open account menu for ${name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="developer-account-menu"
        onClick={() => setIsOpen((open) => !open)}
        className="flex max-w-[230px] items-center gap-2 rounded-xl p-1.5 text-left transition hover:bg-rx-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rx-accent sm:gap-2.5 sm:pl-2"
      >
        <img
          src={user.imageUrl}
          alt=""
          className="size-8 shrink-0 rounded-full object-cover ring-1 ring-rx-line sm:size-9"
        />
        <span className={showCompactName ? 'block min-w-0 max-w-16 sm:max-w-none' : 'hidden min-w-0 sm:block'}>
          <span className="block truncate text-xs font-semibold text-rx-ink">{name}</span>
          <span className="mt-0.5 hidden max-w-36 truncate text-[10px] text-rx-muted sm:block">{email}</span>
        </span>
        <Icon name="chevronDown" size={15} className="hidden shrink-0 text-rx-muted sm:block" />
      </button>

      {isOpen && (
        <div
          id="developer-account-menu"
          role="menu"
          aria-label="Developer account"
          className="absolute right-0 top-full z-30 mt-2 w-[min(19rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-rx-line bg-rx-surface-raised shadow-[0_18px_48px_-24px_rgba(0,0,0,0.24)]"
        >
          <div className="border-b border-rx-line p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-rx-accent">Account details</p>
            <div className="mt-3 flex items-center gap-3">
              <img
                src={user.imageUrl}
                alt={`${name} profile`}
                className="size-11 shrink-0 rounded-full object-cover ring-1 ring-rx-line"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-rx-ink">{name}</p>
                <p className="mt-1 break-all text-xs leading-5 text-rx-muted">{email}</p>
              </div>
            </div>
          </div>
          {signOutError && <p role="alert" className="px-4 pt-3 text-xs text-rx-warning">{signOutError}</p>}
          <div className="p-2">
            <button
              type="button"
              role="menuitem"
              disabled={isSigningOut}
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rx-ink transition hover:bg-rx-canvas disabled:cursor-wait disabled:opacity-60"
            >
              <Icon name="signOut" size={16} className="text-rx-muted" />
              {isSigningOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
