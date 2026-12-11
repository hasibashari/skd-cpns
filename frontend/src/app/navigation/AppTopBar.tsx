import { Link, useLocation } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../../features/auth';
import { resolvePageTitle } from './navItems';

export function AppTopBar() {
  const { pathname } = useLocation();
  const { mode, user } = useAuth();
  const pageTitle = resolvePageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border pt-safe">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4">
        {/* Mobile: Brand mark on left; Desktop: Active page title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/"
            className="md:hidden flex items-center gap-2 text-ink-900 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-brand-900 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight">CAT SKD 2026</span>
          </Link>

          <p className="hidden md:block text-base font-semibold text-ink-900 truncate">
            {pageTitle}
          </p>
        </div>

        {/* Quiet contextual indicator without duplicating sidebar or bottom nav CTAs */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="md:hidden text-xs font-medium text-ink-600 truncate max-w-[140px]">
            {pageTitle !== 'Beranda' ? pageTitle : 'Jalur Umum'}
          </span>

          <span className="hidden md:inline text-xs font-medium text-ink-600 whitespace-nowrap">
            {mode === 'USER' && user ? `Akun: ${user.name}` : 'Mode Tamu — Jalur Umum'}
          </span>
        </div>
      </div>
    </header>
  );
}
