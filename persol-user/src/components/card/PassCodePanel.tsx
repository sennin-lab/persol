import { useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../../lib/api';
import type { PassCode } from '../../types';

/** 取り直す間隔の下限（端末の時計が大きくずれていても、連続して問い合わせないため） */
const MIN_REFETCH_MS = 5000;

/**
 * カードの認証コード（認証許可証用の6桁）。30秒ごとに変わるので、切り替わりの時に取り直す。
 * enabled が false の間は問い合わせない（シートを閉じている間など）。
 */
export function PassCodePanel({ cardId, enabled }: { cardId: string; enabled: boolean }) {
  const [pass, setPass] = useState<PassCode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nowSec, setNowSec] = useState(() => Date.now() / 1000);
  const lastFetch = useRef(0);
  const inFlight = useRef(false);

  const load = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    lastFetch.current = Date.now();
    try {
      const r = await api<PassCode>('GET', `/api/cards/${cardId}/pass-code`);
      setPass(r);
      setError(null);
    } catch (e) {
      setPass(null);
      setError(errorMessage(e));
    } finally {
      inFlight.current = false;
    }
  };

  useEffect(() => {
    if (!enabled) return;
    void load();
    const timer = window.setInterval(() => {
      setNowSec(Date.now() / 1000);
    }, 1000);
    return () => window.clearInterval(timer);
    // 別のカードに切り替わった時だけ取り直す
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId, enabled]);

  // 切り替わり時刻を過ぎたら取り直す（連続しないように間隔を空ける）
  useEffect(() => {
    if (!enabled || !pass) return;
    if (nowSec >= pass.expiresAt && Date.now() - lastFetch.current >= MIN_REFETCH_MS) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowSec, enabled, pass]);

  const remaining = pass ? Math.max(0, Math.ceil(pass.expiresAt - nowSec)) : 0;
  const digits = pass ? `${pass.code.slice(0, 3)} ${pass.code.slice(3)}` : '--- ---';

  return (
    <section className="space-y-2.5 rounded-[20px] bg-m3-primaryContainer/60 p-4 text-m3-onPrimaryContainer">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-bold">認証コード（認証許可証）</span>
        {pass && <span className="font-mono text-[12px] opacity-80">あと {remaining} 秒</span>}
      </div>
      <div className="text-center font-mono text-[30px] font-bold tracking-[0.12em]">{digits}</div>
      {error ? (
        <p className="text-center text-[12px] font-medium text-m3-error">{error}</p>
      ) : (
        <p className="text-center text-[11px] leading-relaxed opacity-80">
          30秒ごとに変わります。外部アプリでカードの確認を求められたら、この番号を入力してください。
        </p>
      )}
    </section>
  );
}
