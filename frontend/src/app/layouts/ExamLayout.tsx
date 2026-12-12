import { Outlet } from 'react-router-dom';

/**
 * Full-focus layout for CAT exam execution.
 * Intentionally excludes application sidebar and mobile bottom navigation
 * to eliminate distractions and maximize question reading area.
 */
export function ExamLayout() {
  return (
    <div className="min-h-screen bg-canvas text-on-canvas flex flex-col">
      <Outlet />
    </div>
  );
}
