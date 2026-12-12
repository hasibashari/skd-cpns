import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { UserAvatar } from '../../shared/components/UserAvatar';
import { PRIMARY_NAV_ITEMS } from './navItems';

export function DesktopSidebar() {
  const { pathname, search } = useLocation();
  const { mode, user } = useAuth();

  return (
    <aside
      aria-label="Navigasi samping"
      className="hidden md:flex w-56 shrink-0 border-r border-outline bg-surface sticky top-0 h-screen flex-col justify-between p-4"
    >
      <div className="flex flex-col gap-6">
        <div className="px-2.5 pt-1 pb-3 border-b border-outline">
          <Link
            to="/"
            className="font-display text-[17px] leading-[24px] font-bold text-on-surface tracking-tight hover:text-primary transition-colors duration-100 ease-out whitespace-nowrap"
          >
            CAT SKD 2026
          </Link>
        </div>

        <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname, search);
            return (
              <Link
                key={item.id}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-2.5 text-[14px] leading-[20px] transition-colors duration-100 ease-out ${
                  active
                    ? 'bg-primary-tint text-on-primary-tint font-semibold'
                    : 'text-on-surface-variant hover:bg-canvas hover:text-on-surface font-normal'
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px] shrink-0"
                  strokeWidth={active ? 2.1 : 1.8}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Account Footer */}
      <div className="pt-3 border-t border-outline">
        {mode === 'USER' && user ? (
          <Link
            to="/profil"
            aria-current={pathname.startsWith('/profil') ? 'page' : undefined}
            className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-canvas transition-colors duration-100 ease-out"
          >
            <UserAvatar name={user.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-[18px] font-semibold text-on-surface truncate">
                {user.name}
              </p>
              <p className="text-[11px] leading-[14px] text-on-surface-variant truncate">
                {user.email}
              </p>
            </div>
          </Link>
        ) : (
          <Link
            to="/masuk"
            aria-current={pathname.startsWith('/masuk') ? 'page' : undefined}
            className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-canvas transition-colors duration-100 ease-out"
          >
            <UserAvatar size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Masuk
              </p>
              <p className="text-[11px] leading-[14px] text-on-surface-variant">
                Mode Tamu
              </p>
            </div>
          </Link>
        )}
      </div>
    </aside>
  );
}
