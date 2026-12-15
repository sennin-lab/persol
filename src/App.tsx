import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { isOnboarded } from './lib/storage';
import { AccountPage } from './pages/AccountPage';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { OAuthPage } from './pages/OAuthPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { WelcomePage } from './pages/WelcomePage';

/** 導入が終わっていなければ、導入画面へ送る */
function RequireOnboarding() {
  return isOnboarded() ? <Outlet /> : <Navigate to="/welcome" replace />;
}

/** 導入済みの端末では、導入画面を開き直してもホームへ戻す */
function WelcomeGate() {
  return isOnboarded() ? <Navigate to="/home" replace /> : <WelcomePage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<WelcomeGate />} />

      <Route element={<RequireOnboarding />}>
        {/* 専用ページ（ヘッダー・ボトムバーなし） */}
        <Route path="/oauth" element={<OAuthPage />} />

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
  );
}
