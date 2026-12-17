import { useEffect, useState } from 'react';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { useFeedback } from '../../hooks/useFeedback';
import { cachedFetch, invalidateCache } from '../../lib/cache';
import { api, errorMessage } from '../../lib/api';
import { fmtDate } from '../../lib/format';
import { notify } from '../../lib/snackbar';
import type { Consent } from '../../types';

/** 連携の種類の表示名 */
const SCOPE_NAME: Record<string, string> = {
  'card:read': 'カード情報',
  'card:auth': '本人確認',
  'card:pass': '認証許可証',
  'card:message': 'メッセージ受け取り',
};

/** 外部連携（許可したアプリ）の一覧と取り消し */
export function ExternalLinks() {
  const feedback = useFeedback();
  const [consents, setConsents] = useState<Consent[] | null>(null);
  const [target, setTarget] = useState<Consent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const r = await cachedFetch<{ consents: Consent[] }>('consents', 5 * 60 * 1000, () =>
        api<{ consents: Consent[] }>('GET', '/api/consents'),
      );
      setConsents(r.consents);
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
      setConsents([]);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const revoke = async () => {
    if (!target) return;
    try {
      await api('DELETE', `/api/consents/${target.id}`);
      invalidateCache('consents');
      feedback('tap');
      notify('連携を取り消しました', 'ok');
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
    setTarget(null);
  };

  return (
    <>
      <div className="px-1 pt-2 text-[12px] font-semibold text-m3-onSurfaceVariant">外部連携</div>
      <div className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] bg-m3-surfaceContainerLow">
        {consents === null && <div className="px-4 py-3.5 text-[13px] text-m3-onSurfaceVariant">読み込み中…</div>}
        {consents?.length === 0 && (
          <div className="px-4 py-3.5 text-[13px] text-m3-onSurfaceVariant">許可しているアプリはありません</div>
        )}
        {consents?.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold">{c.appName}</div>
              <div className="truncate text-[11px] text-m3-onSurfaceVariant">
                {c.developer ? `開発者：${c.developer} · ` : ''}
                {SCOPE_NAME[c.scope] ?? c.scope}
                {c.cardId === null ? '（すべてのカード宛て）' : ''} · 許可日 {fmtDate(c.createdAt)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTarget(c)}
              className="m3-ripple-host shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold text-m3-error hover:bg-m3-errorContainer/70"
            >
              取り消す
            </button>
          </div>
        ))}
      </div>
      {error && <p className="px-1 text-[12px] font-medium text-m3-error">{error}</p>}

      <ConfirmDialog
        open={target !== null}
        icon="fa-solid fa-link-slash"
        title="連携を取り消しますか？"
        confirmLabel="取り消す"
        danger
        onConfirm={() => void revoke()}
        onCancel={() => setTarget(null)}
      >
        {target?.scope === 'card:message'
          ? `「${target.appName}」からのメッセージを受け取れなくなります。`
          : `「${target?.appName}」はカードの情報を読めなくなります。`}
      </ConfirmDialog>
    </>
  );
}
