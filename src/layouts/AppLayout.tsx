import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, Dumbbell, Home, Trophy, UserRound } from 'lucide-react';
import { useEffect } from 'react';
import { stop } from '../services/audio';

const TABS = [
  { to: '/', label: 'בית', icon: Home, end: true },
  { to: '/learn', label: 'למידה', icon: BookOpen },
  { to: '/practice', label: 'תרגול', icon: Dumbbell },
  { to: '/exam', label: 'מבחן', icon: Trophy, end: true },
  { to: '/profile', label: 'פרופיל', icon: UserRound },
];

/** routes where the tab bar is hidden to keep the learner focused */
const FOCUS = [/^\/run\//, /^\/exam\/[^/]+/, /^\/listening\/[^/]+/, /^\/reading\/[^/]+/, /^\/vocab\/[^/]+\/cards/, /^\/pronouns\/dice/, /^\/lesson\//];

export function AppLayout() {
  const loc = useLocation();
  const focus = FOCUS.some((r) => r.test(loc.pathname));
  // stop any speech and scroll to top on navigation
  useEffect(() => {
    stop();
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <>
      <Outlet />
      {!focus && <BottomNav />}
    </>
  );
}

function BottomNav() {
  const loc = useLocation();
  const isActive = (to: string, end?: boolean) => {
    if (end) return loc.pathname === to;
    if (to === '/learn') return ['/learn', '/vocab', '/pronouns', '/grammar', '/writing', '/listening', '/reading', '/phonics', '/enrichment'].some((p) => loc.pathname.startsWith(p));
    if (to === '/practice') return ['/practice', '/mistakes'].some((p) => loc.pathname.startsWith(p));
    if (to === '/profile') return ['/profile', '/parents', '/achievements'].some((p) => loc.pathname.startsWith(p));
    return loc.pathname.startsWith(to);
  };
  return (
    <nav className="safe-bottom no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#e7e4f3] bg-white/95 backdrop-blur" aria-label="ניווט ראשי">
      <ul className="mx-auto flex max-w-2xl items-stretch justify-around px-1">
        {TABS.map(({ to, label, icon: Icon, end }) => {
          const active = isActive(to, end);
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={end}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-xs font-semibold ${active ? 'text-primary' : 'text-muted'}`}
              >
                <span className={`grid h-8 w-14 place-items-center rounded-full transition ${active ? 'bg-soft' : ''}`}>
                  <Icon className="h-5 w-5" aria-hidden strokeWidth={active ? 2.5 : 2} />
                </span>
                {label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
