import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, GraduationCap, LogOut } from 'lucide-react';
import { useAuth } from '../../features/auth';
import { PRIMARY_NAV_ITEMS } from './navItems';

export function DesktopSidebar() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { mode, user, logout } = useAuth();

  // On tablet (md..lg), sidebar defaults to compact rail and can expand on tap; on lg+, always expanded.
  const [tabletExpanded, setTabletExpanded] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside
      aria-label="Navigasi samping"
      className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen bg-surface border-r border-border transition-all ${
        tabletExpanded ? 'w-[248px]' : 'w-[84px] lg:w-[256px]'
      }`}
    >
      {/* Brand header */}
      <div className="h-16 px-4 border-b border-border flex items-center justify-between gap-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 min-w-0 text-ink-900 whitespace-nowrap"
        >
          <span className="w-9 h-9 rounded-lg bg-brand-900 text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </span>
          <span
            className={`font-bold text-base tracking-tight truncate ${
              tabletExpanded ? 'inline' : 'hidden lg:inline'
            }`}
          >
            CAT SKD 2026
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setTabletExpanded((prev) => !prev)}
          aria-label={tabletExpanded ? 'Perkecil navigasi samping' : 'Perluas navigasi samping'}
          aria-expanded={tabletExpanded}
          className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-ink-600 hover:bg-canvas hover:text-ink-900 cursor-pointer shrink-0"
        >
          {tabletExpanded ? (
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Navigation list */}
      <nav aria-label="Navigasi utama desktop" className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname, search);
            return (
              <li key={item.id}>
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] flex items-center rounded-xl transition-colors ${
                    tabletExpanded
                      ? 'flex-row gap-3 px-3.5 py-2.5'
                      : 'flex-col justify-center gap-1 py-2 px-1.5 lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:py-2.5'
                  } ${
                    active
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-ink-600 hover:bg-canvas hover:text-ink-900 font-medium'
                  }`}
                >
                  <Icon
                    className="w-5 h-5 shrink-0"
                    strokeWidth={active ? 2.2 : 1.9}
                    aria-hidden="true"
                  />
                  <span
                    className={`whitespace-nowrap ${
                      tabletExpanded
                        ? 'text-sm'
                        : 'text-[11px] leading-tight lg:text-sm'
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Account status area */}
      <div className="p-3 border-t border-border">
        {mode === 'USER' && user ? (
          <div className="space-y-2">
            <Link
              to="/profil"
              className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-canvas transition-colors ${
                tabletExpanded ? 'justify-start' : 'justify-center lg:justify-start'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 font-bold text-sm flex items-center justify-center shrink-0"
              >
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <div
                className={`min-w-0 ${tabletExpanded ? 'block' : 'hidden lg:block'}`}
              >
                <p className="text-sm font-semibold text-ink-900 truncate">{user.name}</p>
                <p className="text-xs text-ink-600 truncate">{user.email}</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Keluar dari akun"
              className={`w-full min-h-[40px] flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-ink-600 hover:text-danger hover:bg-danger-soft/60 rounded-xl transition-colors cursor-pointer disabled:opacity-50 ${
                tabletExpanded ? '' : 'lg:justify-start'
              }`}
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className={tabletExpanded ? 'inline' : 'hidden lg:inline'}>
                {loggingOut ? 'Keluar...' : 'Keluar'}
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div
              className={`px-2 py-1 ${tabletExpanded ? 'block' : 'hidden lg:block'}`}
            >
              <p className="text-xs font-semibold text-ink-900">Mode Tamu</p>
              <p className="text-xs text-ink-600 mt-0.5">
                Latihan langsung tanpa login
              </p>
            </div>
            <Link
              to="/masuk"
              className={`w-full min-h-[42px] inline-flex items-center justify-center px-3 py-2 text-xs sm:text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl whitespace-nowrap transition-colors`}
            >
              <span className={tabletExpanded ? 'inline' : 'hidden lg:inline'}>
                Masuk / Daftar
              </span>
              <span className={tabletExpanded ? 'hidden' : 'inline lg:hidden'}>
                Masuk
              </span>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
