import { Outlet, useLocation } from 'react-router-dom';
import { BottomNavigation } from '../navigation/BottomNavigation';
import { DesktopSidebar } from '../navigation/DesktopSidebar';

export function MainLayout() {
  const { pathname } = useLocation();
  const hasBottomNav = !pathname.startsWith('/masuk');

  return (
    <div className="min-h-screen bg-canvas text-on-canvas flex">
      <DesktopSidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <div className={`flex-1 w-full ${hasBottomNav ? 'pb-24 md:pb-10' : 'pb-10'}`}>
          <Outlet />
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
