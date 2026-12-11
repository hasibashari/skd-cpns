import { Outlet, useLocation } from 'react-router-dom';
import { AppTopBar } from '../navigation/AppTopBar';
import { BottomNavigation } from '../navigation/BottomNavigation';
import { DesktopSidebar } from '../navigation/DesktopSidebar';

export function MainLayout() {
  const { pathname } = useLocation();
  const hasBottomNav = !pathname.startsWith('/masuk');

  return (
    <div className="min-h-screen bg-canvas text-ink-900 flex">
      <DesktopSidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <AppTopBar />

        <div className={`flex-1 w-full ${hasBottomNav ? 'pb-24 md:pb-8' : 'pb-8'}`}>
          <Outlet />
        </div>

        <footer className="hidden md:block border-t border-border bg-surface">
          <div className="max-w-[1200px] mx-auto px-6 lg:px-8 py-5 flex items-center justify-between gap-4 text-xs text-ink-600">
            <span>CAT SKD CPNS 2026 — Sarana Latihan Mandiri Jalur Umum</span>
            <span className="font-mono">Target Produk v2026.1-draft</span>
          </div>
        </footer>
      </div>

      <BottomNavigation />
    </div>
  );
}
