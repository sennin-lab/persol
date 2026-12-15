import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

// Font Awesome Free に regular の house が無いため、同じ輪郭スタイルの家を SVG で描く
function HouseOutlineIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M3.5 10.2 12 3.5l8.5 6.7V20a1 1 0 0 1-1 1h-4.5v-6h-6v6H4.5a1 1 0 0 1-1-1z" />
    </svg>
  );
}

const ITEMS: { to: string; label: string; icon: ReactNode }[] = [
  { to: '/home', label: 'ホーム', icon: <HouseOutlineIcon /> },
  { to: '/register', label: '登録', icon: <i className="fa-solid fa-plus text-[17px]" /> },
  { to: '/auth', label: '認証', icon: <i className="fa-solid fa-lock text-[17px]" /> },
];

export function BottomNav() {
  return (
    <nav className="m3-nav">
      {ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} className="m3-nav-item">
          {({ isActive }) => (
            <>
              <div className={`m3-nav-pill ${isActive ? 'active' : ''}`}>{item.icon}</div>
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
