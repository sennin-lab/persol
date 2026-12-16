import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFeedback } from '../../hooks/useFeedback';
import { logout } from '../../lib/session';
import { notify } from '../../lib/snackbar';

type MenuState = 'closed' | 'open' | 'closing';
type MenuAction = 'account' | 'settings' | 'logout';

const CLOSE_MS = 200;

const ITEMS: { action: MenuAction; label: string; icon: string; iconTone: string; text: string }[] = [
  {
    action: 'account',
    label: 'アカウント',
    icon: 'fa-regular fa-user',
    iconTone: 'bg-m3-primaryContainer text-m3-onPrimaryContainer',
    text: 'text-m3-onSurface',
  },
  {
    action: 'settings',
    label: '設定',
    icon: 'fa-solid fa-gear',
    iconTone: 'bg-m3-secondaryContainer text-m3-onSecondaryContainer',
    text: 'text-m3-onSurface',
  },
];

export function BrandMenu() {
  const [menu, setMenu] = useState<MenuState>('closed');
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const feedback = useFeedback();

  // 閉じるアニメーション後に DOM から外す
  useEffect(() => {
    if (menu !== 'closing') return;
    const timer = window.setTimeout(() => setMenu('closed'), CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [menu]);

  // 外側タップ・Escape で閉じる
  useEffect(() => {
    if (menu !== 'open') return;
    const onDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setMenu((prev) => (prev === 'open' ? 'closing' : prev));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu((prev) => (prev === 'open' ? 'closing' : prev));
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  const toggle = () => {
    feedback('tap');
    setMenu((prev) => (prev === 'open' ? 'closing' : 'open'));
  };

  const handleAction = (action: MenuAction) => {
    feedback('tap');
    setMenu('closing');
    if (action === 'logout') {
      void logout().then(() => {
        notify('ログアウトしました');
        navigate('/login', { replace: true });
      });
      return;
    }
    navigate(action === 'account' ? '/account' : '/settings');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        className="m3-ripple-host inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-full hover:bg-m3-onSurface/5 font-bold text-[22px] tracking-[-0.02em] text-m3-onSurface"
      >
        <span>Persol</span>
        <i
          className={`fa-solid fa-chevron-down text-[11px] text-m3-onSurfaceVariant transition-transform duration-200 ${
            menu === 'open' ? 'rotate-180' : ''
          }`}
        />
      </button>

      {menu !== 'closed' && (
        <div className={`brand-menu-popover ${menu === 'open' ? 'is-open' : 'is-closing'}`}>
          {ITEMS.map((item) => (
            <button
              key={item.action}
              type="button"
              onClick={() => handleAction(item.action)}
              className={`m3-ripple-host w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl hover:bg-m3-surfaceContainer text-left text-[14px] font-semibold ${item.text}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${item.iconTone}`}>
                <i className={item.icon} />
              </div>
              <span>{item.label}</span>
            </button>
          ))}
          <div className="my-1 border-t border-m3-outlineVariant/50" />
          <button
            type="button"
            onClick={() => handleAction('logout')}
            className="m3-ripple-host w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl hover:bg-m3-errorContainer/70 text-left text-[14px] font-semibold text-m3-error"
          >
            <div className="w-8 h-8 rounded-full bg-m3-errorContainer text-m3-onErrorContainer flex items-center justify-center text-xs shrink-0">
              <i className="fa-solid fa-right-from-bracket" />
            </div>
            <span>ログアウト</span>
          </button>
        </div>
      )}
    </div>
  );
}
