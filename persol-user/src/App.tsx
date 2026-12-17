import { useLayoutEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LiquidBackdrop } from './components/common/LiquidBackdrop';
import { AppLayout } from './components/layout/AppLayout';
import { savePendingClaim } from './lib/claim';
import { isLoggedIn } from './lib/session';
import { isOnboarded } from './lib/storage';
import { useAppStore } from './store/AppContext';
import { AccountPage } from './pages/AccountPage';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { OAuthAuthorizePage } from './pages/OAuthAuthorizePage';
import { OAuthCallbackPage } from './pages/OAuthCallbackPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { SignupPage } from './pages/SignupPage';
import { WelcomePage } from './pages/WelcomePage';

/** ログインしていなければ、導入画面かログイン画面へ送る */
function RequireLogin() {
  const location = useLocation();
  if (isLoggedIn()) return <Outlet />;
  // 登録URLから開いた時は、ログイン後に続けて登録できるようコードを覚えておく
  const code = new URLSearchParams(location.search).get('code');
  if (location.pathname === '/register' && code) savePendingClaim(code);
  return <Navigate to={isOnboarded() ? '/login' : '/welcome'} replace />;
}

/** ログイン済みなら、ホームへ戻す（導入・ログイン・登録の画面） */
function PublicOnly({ children }: { children: React.ReactNode }) {
  return isLoggedIn() ? <Navigate to="/home" replace /> : <>{children}</>;
}

/** Liquid Glass の設定を、画面全体（html の lg クラス）と背景に反映する */
function ThemeSync() {
  const { state } = useAppStore();
  const on = state.settings.liquidGlass;

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('lg', on);
  }, [on]);

  return on ? <LiquidBackdrop /> : null;
}

export default function App() {
  return (
    <>
      <ThemeSync />
      <Routes>
        <Route path="/welcome" element={<PublicOnly><WelcomePage /></PublicOnly>} />
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/signup" element={<PublicOnly><SignupPage /></PublicOnly>} />

        <Route element={<RequireLogin />}>
          {/* 外部連携（OAuth 2.0）。ヘッダー・ボトムバーなしの専用ページ */}
          <Route path="/oauth/authorize" element={<OAuthAuthorizePage />} />
          <Route path="/oauth/callback" element={<OAuthCallbackPage />} />

          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
