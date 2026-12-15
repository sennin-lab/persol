import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setOnboarded } from '../lib/storage';

// 0秒：Persol → 1秒：下へ移動＋「ようこそ」 → 2秒：左へ寄せて「Persolへ」 → 3秒：ボタン
type Phase = 'logo' | 'moved' | 'named' | 'buttons';
const STEP_MS = 1000;

export function WelcomePage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('logo');

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase('moved'), STEP_MS),
      window.setTimeout(() => setPhase('named'), STEP_MS * 2),
      window.setTimeout(() => setPhase('buttons'), STEP_MS * 3),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const moved = phase !== 'logo';
  const named = phase === 'named' || phase === 'buttons';
  const showButtons = phase === 'buttons';

  const finish = (to: '/home' | '/register') => {
    setOnboarded();
    navigate(to, { replace: true });
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-white text-m3-onSurface">
      {/* ロゴ：下へ移動し、少しだけ左へ寄る */}
      <div
        className="absolute left-1/2 top-1/2 flex flex-col items-center whitespace-nowrap"
        style={{
          transform: `translate(calc(-50% + ${named ? -8 : 0}px), calc(-50% + ${moved ? 14 : 0}vh))`,
          transition: 'transform 0.9s var(--m3-motion-emphasized)',
        }}
      >
        <div
          className="mb-1 text-[16px] font-semibold text-m3-onSurfaceVariant"
          style={{
            opacity: moved ? 1 : 0,
            transform: `translateY(${moved ? 0 : 10}px)`,
            transition: 'opacity 0.7s var(--m3-motion-standard), transform 0.7s var(--m3-motion-emphasized)',
          }}
        >
          ようこそ
        </div>

        <div className="text-[48px] font-bold leading-none tracking-tight">
          Persol
          <span
            className="inline-block overflow-hidden align-bottom"
            style={{
              maxWidth: named ? '1em' : '0em',
              opacity: named ? 1 : 0,
              transition: 'max-width 0.6s var(--m3-motion-emphasized), opacity 0.6s var(--m3-motion-standard)',
            }}
          >
            へ
          </span>
        </div>
      </div>

      {/* 下から現れるボタン */}
      <div
        className="absolute inset-x-0 bottom-0 px-6"
        style={{
          paddingBottom: 'calc(40px + env(safe-area-inset-bottom, 0px))',
          opacity: showButtons ? 1 : 0,
          transform: `translateY(${showButtons ? 0 : 32}px)`,
          transition: 'opacity 0.6s var(--m3-motion-standard), transform 0.7s var(--m3-motion-emphasized)',
          pointerEvents: showButtons ? 'auto' : 'none',
        }}
      >
        <div className="mx-auto flex w-full max-w-[360px] flex-col gap-3">
          <button
            type="button"
            onClick={() => finish('/home')}
            className="m3-ripple-host rounded-full border border-m3-outline bg-white py-3.5 text-[15px] font-semibold text-m3-primary hover:bg-m3-surfaceContainerLow"
          >
            ログイン
          </button>
          <button
            type="button"
            onClick={() => finish('/register')}
            className="m3-ripple-host rounded-full bg-m3-primary py-3.5 text-[15px] font-semibold text-m3-onPrimary shadow-md hover:brightness-105"
          >
            新規登録
          </button>
        </div>
      </div>
    </div>
  );
}
