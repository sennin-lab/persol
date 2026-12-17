import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { logout } from '../lib/session';

const NAV = [
  { to: '/auth-keys', label: '認証キー' },
  { to: '/templates', label: 'デザイン' },
  { to: '/oauth-clients', label: '連携アプリ' },
  { to: '/users', label: 'ユーザー' },
  { to: '/issue', label: 'カード発行' },
  { to: '/cards', label: '発行済み' },
  { to: '/verify', label: 'QR検証' },
];

export function Layout() {
  const navigate = useNavigate();
  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="shell">
      <header className="topbar">
        <strong className="brand">persol admin</strong>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <button className="ghost" onClick={onLogout}>
          ログアウト
        </button>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
