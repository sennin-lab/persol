import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PinSetupStep } from '../components/register/PinSetupStep';
import { useFeedback } from '../hooks/useFeedback';
import { api, errorMessage } from '../lib/api';
import { clearPendingClaim, extractClaimCode, getPendingClaim } from '../lib/claim';
import { fmtDate } from '../lib/format';
import { notify } from '../lib/snackbar';
import { syncCards } from '../lib/sync';
import { useAppStore } from '../store/AppContext';
import type { ServerCard } from '../types';

/**
 * 登録コード（管理者から外部アプリ・メールなどで届いたもの）で、自分のカードをウォレットに登録する。
 * 登録URLから開いた時は、コードを入れて自動で登録する。
 */
export function RegisterPage() {
  const { state, dispatch } = useAppStore();
  const feedback = useFeedback();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [input, setInput] = useState(() => params.get('code') ?? getPendingClaim() ?? '');
  const [added, setAdded] = useState<ServerCard | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoStarted = useRef(false);

  const claim = async (raw: string) => {
    const code = extractClaimCode(raw);
    if (!code) {
      feedback('err');
      setError('登録コードの形式が正しくありません（CLM-で始まるコード、または登録URLを入力してください）');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ card: ServerCard }>('POST', '/api/cards/claim', { code });
      if (state.cards.some((c) => c.id === r.card.id)) {
        feedback('err');
        setError(`「${r.card.id}」は既にこの端末に登録されています`);
        return;
      }
      feedback('scan');
      setInput('');
      await syncCards(dispatch);
      if (r.card.hasPin) {
        notify('カードを登録しました', 'ok');
        navigate('/home', { replace: true });
        return;
      }
      // PIN が未設定なら、続けて PIN を決めてもらう
      setAdded(r.card);
    } catch (e) {
      feedback('err');
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  // 登録URLから開いた場合は、一度だけ自動で登録する
  useEffect(() => {
    if (autoStarted.current) return;
    autoStarted.current = true;
    const code = params.get('code') ?? getPendingClaim();
    clearPendingClaim();
    if (code) void claim(code);
    // 初回だけ実行する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setPin = async (pin: string) => {
    if (!added) return;
    await api('PUT', `/api/cards/${added.id}/pin`, { pin });
    await syncCards(dispatch);
    notify('カードを登録しました', 'ok');
    navigate('/home', { replace: true });
  };

  if (added) {
    return (
      <PinSetupStep
        summary={
          <>
            <div className="truncate text-[14px] font-bold text-m3-onSurface">{added.id}</div>
            <div className="truncate text-[11px] text-m3-onSurfaceVariant">
              {added.design.title ?? 'カード'} · 有効期限 {added.expiresAt == null ? '指定なし' : fmtDate(added.expiresAt)}
            </div>
          </>
        }
        onSubmit={setPin}
        onBack={() => navigate('/home', { replace: true })}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="space-y-1.5 pt-1">
        <div className="text-[20px] font-bold tracking-tight text-m3-onSurface">カードを登録</div>
        <div className="text-[12px] leading-relaxed text-m3-onSurfaceVariant">
          管理者から届いた登録コード（CLM-で始まる文字列）か、登録URLを入力してください。
          メールやメッセージで受け取ったURLを開けば、自動で登録されます。
        </div>
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) void claim(input);
        }}
      >
        <label className="block">
          <span className="mb-1.5 block px-1 text-[12px] font-semibold text-m3-onSurfaceVariant">登録コード / 登録URL</span>
          <input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(null);
            }}
            placeholder="CLM-XXXX-XXXX-XXXX-XXXX"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            className="w-full rounded-[20px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest px-4 py-3.5 font-mono text-[14px] tracking-wide text-m3-onSurface outline-none focus:border-m3-primary"
          />
        </label>

        {error && <p className="px-1 text-[12px] font-medium text-m3-error">{error}</p>}

        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="m3-ripple-host w-full rounded-full bg-m3-primary py-3.5 text-[14px] font-semibold text-m3-onPrimary shadow-md disabled:opacity-50"
        >
          {busy ? '登録中…' : 'カードを登録'}
        </button>
      </form>

      <p className="px-1 text-center text-[11px] leading-relaxed text-m3-onSurfaceVariant">
        登録したカードは、PINを設定するまで本人認証に使えません。
      </p>
    </div>
  );
}
