import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useGlobalRipple } from '../../hooks/useGlobalRipple';
import { useGyroSync } from '../../hooks/useGyroSync';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useViewportHeight } from '../../hooks/useViewportHeight';
import { notify } from '../../lib/snackbar';
import { Snackbar } from '../common/Snackbar';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';
import { OfflineNotice } from './OfflineNotice';

// オフラインでも開ける画面（カード表示のみ）
const OFFLINE_ALLOWED_PATHS = ['/home'];

export function AppLayout() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const online = useOnlineStatus();
  const wasOnline = useRef(online);

  useViewportHeight();
  useGlobalRipple();
  useGyroSync();

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [location.pathname]);

  // オフラインから復帰したら知らせる
  useEffect(() => {
    if (!wasOnline.current && online) notify('オンラインに復帰しました', 'ok');
    wasOnline.current = online;
  }, [online]);

  const showContent = online || OFFLINE_ALLOWED_PATHS.includes(location.pathname);

  return (
    <div className="app-shell">
      <BottomNav />
      <div className="app-body">
        <AppHeader />
        {!online && (
          <div role="status" className="offline-banner">
            <i className="fa-solid fa-wifi-slash" />
            オフラインです
          </div>
        )}
        <main ref={mainRef} id="main-scroll" className="no-scrollbar">
          <div key={location.pathname} className="view m3-view-enter">
            {showContent ? <Outlet /> : <OfflineNotice />}
          </div>
        </main>
      </div>
      <Snackbar />
    </div>
  );
}
