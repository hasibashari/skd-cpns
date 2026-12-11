import { Link, useLocation } from 'react-router-dom';
import { PRIMARY_NAV_ITEMS } from './navItems';

export function BottomNavigation() {
  const { pathname, search } = useLocation();

  // Hide bottom navigation on authentication screen for focused form interaction
  if (pathname.startsWith('/masuk')) {
    return null;
  }

  return (
    <nav
      aria-label="Navigasi utama mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border pb-safe shadow-[0_-2px_10px_rgba(23,32,51,0.04)]"
    >
      <ul className="grid grid-cols-5 h-16">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname, search);
          return (
            <li key={item.id} className="h-full">
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`relative h-full w-full min-h-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  active
                    ? 'text-brand-600 font-semibold'
                    : 'text-ink-600 hover:text-ink-900 font-medium'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-3 h-0.5 rounded-b-full bg-brand-600"
                  />
                )}
                <Icon
                  className="w-5 h-5 shrink-0"
                  strokeWidth={active ? 2.25 : 1.9}
                  aria-hidden="true"
                />
                <span className="text-[11px] leading-none whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
