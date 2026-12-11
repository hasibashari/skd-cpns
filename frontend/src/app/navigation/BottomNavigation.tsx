import { Link, useLocation } from 'react-router-dom';
import { PRIMARY_NAV_ITEMS } from './navItems';

export function BottomNavigation() {
  const { pathname, search } = useLocation();

  if (pathname.startsWith('/masuk')) {
    return null;
  }

  return (
    <nav
      aria-label="Navigasi bawah"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-outline bg-surface pb-safe"
    >
      <div className="grid grid-cols-4 h-16">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname, search);
          return (
            <Link
              key={item.id}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors duration-100 ease-out ${
                active
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface font-medium'
              }`}
            >
              <Icon
                className="w-[20px] h-[20px] shrink-0"
                strokeWidth={active ? 2.1 : 1.8}
                aria-hidden="true"
              />
              <span className="text-[12px] leading-[16px] whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
