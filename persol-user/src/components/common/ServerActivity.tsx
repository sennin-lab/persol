import { useEffect, useState } from 'react';
import { subscribeActivity } from '../../lib/api';

/**
 * サーバーに問い合わせ中の表示（Google 風の 4 色のバー＋「サーバーに問い合わせ中…」）。
 * 一瞬で終わる通信では出さない（180ms 以上かかった時だけ表示する）。
 */
export function ServerActivity() {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let timer = 0;
    const unsubscribe = subscribeActivity((pending) => {
      window.clearTimeout(timer);
      if (pending > 0) {
        timer = window.setTimeout(() => setBusy(true), 180);
      } else {
        setBusy(false);
      }
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  if (!busy) return null;
  return (
    <div className="server-activity" role="status" aria-live="polite">
      <div className="server-activity__bar" />
      <div className="server-activity__pill">
        <span className="server-activity__dot" />
        サーバーに問い合わせ中…
      </div>
    </div>
  );
}
