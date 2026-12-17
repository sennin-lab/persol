import { useState } from 'react';
import { BottomSheet } from '../common/BottomSheet';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { PassCodePanel } from './PassCodePanel';
import { PinChangeFlow } from './PinChangeFlow';
import { cardStateLabel } from './CardListItem';
import { useFeedback } from '../../hooks/useFeedback';
import { api, errorMessage, lockUntilText } from '../../lib/api';
import { fmtDate } from '../../lib/format';
import { notify } from '../../lib/snackbar';
import { syncCards } from '../../lib/sync';
import { useAppStore } from '../../store/AppContext';
import type { WalletCard } from '../../types';

interface CardInfoSheetProps {
  card: WalletCard;
  open: boolean;
  onClose: () => void;
  /** 開いた時に最初に出す画面（PIN未設定の案内からは 'pin'） */
  initialMode?: 'info' | 'pin';
}

// シートの退場アニメーションが終わってから一覧を取り直す（表示が切り替わって見えないように）
const RESYNC_DELAY_MS = 300;

export function CardInfoSheet({ card, open, onClose, initialMode = 'info' }: CardInfoSheetProps) {
  const { dispatch } = useAppStore();
  const feedback = useFeedback();
  const [mode, setMode] = useState<'info' | 'pin'>(initialMode);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rows = [
    { label: '認証番号', value: card.id },
    { label: '発行会社', value: card.design.company || '—' },
    { label: '発行日', value: fmtDate(card.issuedAt) },
    { label: '有効期限', value: card.expiresAt == null ? '指定なし' : fmtDate(card.expiresAt) },
    { label: '状態', value: cardStateLabel(card) },
    { label: 'PIN', value: card.hasPin ? '設定済み' : '未設定' },
    { label: '認証の失敗', value: `${card.failedAttempts} / ${card.maxAttempts} 回` },
  ];
  if (card.lockedUntil) rows.push({ label: 'ロック解除', value: lockUntilText(card.lockedUntil) });

  const togglePause = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('POST', `/api/cards/${card.id}/pause`, { paused: !card.paused });
      feedback('tap');
      notify(card.paused ? 'カードを再開しました' : 'カードを一時停止しました', 'ok');
      await syncCards(dispatch);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setConfirmRemove(false);
    setError(null);
    try {
      await api('DELETE', `/api/cards/${card.id}`);
      feedback('tap');
      notify('ウォレットから削除しました');
      onClose();
      window.setTimeout(() => void syncCards(dispatch), RESYNC_DELAY_MS);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const pinDone = () => {
    setMode('info');
    void syncCards(dispatch);
  };

  return (
    <>
      <BottomSheet
        open={open}
        title={mode === 'pin' ? (card.hasPin ? 'PINを変更' : 'PINを設定') : 'カード情報'}
        onClose={() => {
          setMode('info');
          onClose();
        }}
      >
        {mode === 'pin' ? (
          <PinChangeFlow cardId={card.id} hasPin={card.hasPin} onDone={pinDone} onCancel={() => setMode('info')} />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-[18px] font-bold text-m3-onSurface">{card.id}</div>
                <div className="truncate text-[12px] text-m3-onSurfaceVariant">{card.design.title ?? ''}</div>
              </div>
              <span className="shrink-0 rounded-full bg-m3-surfaceContainerHighest px-3 py-1 text-[12px] font-semibold text-m3-onSurfaceVariant">
                {cardStateLabel(card)}
              </span>
            </div>

            <dl className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[20px] bg-m3-surfaceContainerLow text-[13px]">
              {rows.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-4 py-3">
                  <dt className="shrink-0 text-m3-onSurfaceVariant">{row.label}</dt>
                  <dd className="break-all text-right font-mono text-m3-onSurface">{row.value}</dd>
                </div>
              ))}
            </dl>

            <PassCodePanel cardId={card.id} enabled={open && card.hasPin} />

            {error && <p className="text-[12px] font-medium text-m3-error">{error}</p>}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={togglePause}
                className="m3-ripple-host flex items-center justify-center gap-2 rounded-2xl bg-m3-secondaryContainer py-3.5 text-[14px] font-semibold text-m3-onSecondaryContainer hover:brightness-95 disabled:opacity-50"
              >
                <i className={`fa-solid ${card.paused ? 'fa-play' : 'fa-pause'}`} />
                {card.paused ? '再開' : '一時停止'}
              </button>
              <button
                type="button"
                onClick={() => setMode('pin')}
                className="m3-ripple-host flex items-center justify-center gap-2 rounded-2xl bg-m3-primaryContainer py-3.5 text-[14px] font-semibold text-m3-onPrimaryContainer hover:brightness-95"
              >
                <i className="fa-solid fa-key" />
                {card.hasPin ? 'PINを変更' : 'PINを設定'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="m3-ripple-host col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-m3-errorContainer py-3.5 text-[14px] font-semibold text-m3-onErrorContainer hover:brightness-95"
              >
                <i className="fa-regular fa-trash-can" />
                ウォレットから削除
              </button>
            </div>
          </>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={confirmRemove}
        icon="fa-regular fa-trash-can"
        title="ウォレットから削除しますか？"
        confirmLabel="削除する"
        danger
        onConfirm={remove}
        onCancel={() => setConfirmRemove(false)}
      >
        「{card.id}」をこの端末のウォレットから外します。
        <br />
        登録コードがあれば、いつでも戻せます。
      </ConfirmDialog>
    </>
  );
}
