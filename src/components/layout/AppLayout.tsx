import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useGlobalRipple } from '../../hooks/useGlobalRipple';
import { useGyroSync } from '../../hooks/useGyroSync';
import { useViewportHeight } from '../../hooks/useViewportHeight';
import { Snackbar } from '../common/Snackbar';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';

export function AppLayout() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  useViewportHeight();
  useGlobalRipple();
  useGyroSync();

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <BottomNav />
      <div className="app-body">
        <AppHeader />
        <main ref={mainRef} id="main-scroll" className="no-scrollbar">
          <div key={location.pathname} className="view m3-view-enter">
            <Outlet />
          </div>
        </main>
      </div>
      <Snackbar />
    </div>
  );
}
