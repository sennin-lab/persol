import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useGlobalRipple } from '../../hooks/useGlobalRipple';
import { useGyroSync } from '../../hooks/useGyroSync';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useViewportHeight } from '../../hooks/useViewportHeight';
import { notify } from '../../lib/snackbar';
import { syncCards } from '../../lib/sync';
import { useAppStore } from '../../store/AppContext';
import { Snackbar } from '../common/Snackbar';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';
import { OfflineNotice } from './OfflineNotice';

// オフラインでも開ける画面（保存済みのカード表示）
const OFFLINE_ALLOWED_PATHS = ['/home'];
// 画面の並び（左から右へ）。切替の方向に使う
const PAGE_ORDER = ['/home', '/register', '/auth', '/settings', '/account'];

export function AppLayout() {
  const location = useLocation();
  const { dispatch } = useAppStore();
  const mainRef = useRef<HTMLElement>(null);
  const online = useOnlineStatus();
  const wasOnline = useRef(online);
  const [sidebarOpen, setSidebarOpen] = useState(() => localStorage.getItem('persol.sidebar') === 'open');

  useViewportHeight();
  useGlobalRipple();
  useGyroSync();

  useEffect(() => {
    localStorage.setItem('persol.sidebar', sidebarOpen ? 'open' : 'closed');
  }, [sidebarOpen]);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [location.pathname]);

  // オンラインの間は、カードを定期的にサーバーから取り直す
  useEffect(() => {
    if (!online) return;
    void syncCards(dispatch);
    const timer = window.setInterval(() => void syncCards(dispatch), 60_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void syncCards(dispatch);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [online, dispatch]);

  // オフラインから復帰したら知らせる
  useEffect(() => {
    if (!wasOnline.current && online) notify('オンラインに復帰しました', 'ok');
    wasOnline.current = online;
  }, [online]);

  const showContent = online || OFFLINE_ALLOWED_PATHS.includes(location.pathname);

  const currentIndex = PAGE_ORDER.indexOf(location.pathname);
  const prevIndexRef = useRef(currentIndex);
  const pageClass = currentIndex >= prevIndexRef.current ? 'page-from-right' : 'page-from-left';
  useEffect(() => {
    prevIndexRef.current = currentIndex;
  }, [currentIndex]);

  return (
    <div className={`app-shell ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <BottomNav sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <div className="app-body">
        <AppHeader />
        {!online && (
          <div role="status" className="offline-banner">
            <i className="fa-solid fa-wifi-slash" />
            オフラインです（保存済みのカードを表示しています）
          </div>
        )}
        <main ref={mainRef} id="main-scroll" className="no-scrollbar">
          <div key={location.pathname} className={`view ${pageClass}`}>
            {showContent ? <Outlet /> : <OfflineNotice />}
          </div>
        </main>
      </div>
      <Snackbar />
    </div>
  );
}
