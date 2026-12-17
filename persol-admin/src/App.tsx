import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { isLoggedIn } from './lib/session';
import { AuthKeysPage } from './pages/AuthKeysPage';
import { CardsPage } from './pages/CardsPage';
import { IssuePage } from './pages/IssuePage';
import { LoginPage } from './pages/LoginPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { OAuthClientsPage } from './pages/OAuthClientsPage';
import { UsersPage } from './pages/UsersPage';
import { VerifyPage } from './pages/VerifyPage';

function Protected({ children }: { children: ReactNode }) {
  return isLoggedIn() ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <Protected>
              <Layout />
            </Protected>
          }
        >
          <Route path="/" element={<Navigate to="/auth-keys" replace />} />
          <Route path="/auth-keys" element={<AuthKeysPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/oauth-clients" element={<OAuthClientsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/issue" element={<IssuePage />} />
          <Route path="/cards" element={<CardsPage />} />
          <Route path="/verify" element={<VerifyPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
