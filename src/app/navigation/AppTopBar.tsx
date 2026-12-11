import { Link, useLocation } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../../features/auth';
import { resolvePageTitle } from './navItems';

export function AppTopBar() {
  const { pathname } = useLocation();
  const { mode, user } = useAuth();
  const pageTitle = resolvePageTitle(pathname);

  const isSimulasiPage = pathname.startsWith('/simulasi');
  const isAuthPage = pathname.startsWith('/masuk');

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border pt-safe">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4">
        {/* Mobile left: Brand logo; Desktop left: Page title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/"
            className="md:hidden flex items-center gap-2 text-ink-900 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-[10px] bg-brand-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight">CAT SKD 2026</span>
          </Link>

          <p className="hidden md:block text-base font-semibold text-ink-900 truncate">
            {pageTitle}
          </p>
        </div>

        {/* Right contextual action (never duplicates sidebar nav) */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Mobile contextual account/status action */}
          <div className="md:hidden flex items-center">
            {mode === 'USER' && user ? (
              <Link
                to="/profil"
                aria-label={`Profil ${user.name}`}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-brand-50 text-brand-700 text-xs font-semibold truncate max-w-[140px] flex items-center"
              >
                {user.name}
              </Link>
            ) : !isAuthPage ? (
              <Link
                to="/masuk"
                className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-[10px] whitespace-nowrap inline-flex items-center"
              >
                Masuk
              </Link>
            ) : null}
          </div>

          {/* Desktop contextual action */}
          <div className="hidden md:flex items-center gap-3">
            <span className="text-xs text-ink-600 whitespace-nowrap">
              {mode === 'USER' && user ? user.name : 'Mode Tamu'}
            </span>
            {!isSimulasiPage && (
              <Link
                to="/simulasi"
                className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-[10px] whitespace-nowrap inline-flex items-center"
              >
                Mulai Simulasi
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
