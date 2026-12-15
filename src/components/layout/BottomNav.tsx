import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/home', label: 'ホーム', icon: 'fa-solid fa-wallet' },
  { to: '/register', label: '登録', icon: 'fa-solid fa-qrcode' },
  { to: '/auth', label: '認証', icon: 'fa-solid fa-shield-halved' },
];

export function BottomNav() {
  return (
    <nav className="m3-nav">
      {ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} className="m3-nav-item">
          {({ isActive }) => (
            <>
              <div className={`m3-nav-pill ${isActive ? 'active' : ''}`}>
                <i className={`${item.icon} text-[17px]`} />
              </div>
              <span
                className={`text-[12px] ${
                  isActive ? 'font-semibold text-m3-onSurface' : 'font-medium text-m3-onSurfaceVariant'
                }`}
              >
                {item.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
