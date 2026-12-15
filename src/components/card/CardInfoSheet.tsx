import { useState } from 'react';
import { MAX_ATTEMPTS } from '../../constants/app';
import { useFeedback } from '../../hooks/useFeedback';
import { notify } from '../../lib/snackbar';
import { useAppStore } from '../../store/AppContext';
import type { PassCard } from '../../types';
import { BottomSheet } from '../common/BottomSheet';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface CardInfoSheetProps {
  card: PassCard;
  open: boolean;
  onClose: () => void;
}

// シートの退場アニメーションが終わってから削除する（カードが切り替わって見えないように）
const DELETE_DELAY_MS = 300;

export function CardInfoSheet({ card, open, onClose }: CardInfoSheetProps) {
  const { dispatch } = useAppStore();
  const feedback = useFeedback();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const status = card.suspended
    ? { label: '停止中', icon: 'fa-pause', tone: 'bg-m3-surfaceContainerHighest text-m3-onSurfaceVariant' }
    : card.locked
      ? { label: 'ロック中', icon: 'fa-lock', tone: 'bg-m3-errorContainer text-m3-onErrorContainer' }
      : { label: '有効', icon: 'fa-circle-check', tone: 'bg-m3-successContainer text-m3-onSuccessContainer' };

  const rows = [
    { label: '認証番号', value: card.id },
    { label: '発行会社', value: card.company },
    { label: '発行日', value: card.issueDate },
    { label: '有効期限', value: card.exp || '指定なし' },
    { label: '認証失敗', value: `${card.failedAttempts} / ${MAX_ATTEMPTS} 回` },
    { label: '発行者', value: card.issuerInfo },
  ];

  const toggleSuspend = () => {
    feedback('tap');
    dispatch({ type: 'card/toggleSuspend', key: card.key });
    notify(card.suspended ? 'カードを再開しました' : 'カードを停止しました', 'ok');
  };

  const removeCard = () => {
    setConfirmOpen(false);
    feedback('tap');
    onClose();
    window.setTimeout(() => dispatch({ type: 'card/delete', key: card.key }), DELETE_DELAY_MS);
    notify('カードを削除しました');
  };

  return (
    <>
      <BottomSheet open={open} title="カード情報" onClose={onClose}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[18px] font-bold text-m3-onSurface truncate">{card.id}</div>
            <div className="text-[12px] text-m3-onSurfaceVariant truncate">{card.title}</div>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${status.tone}`}
          >
            <i className={`fa-solid ${status.icon}`} />
            {status.label}
          </span>
        </div>

        <dl className="rounded-[20px] bg-m3-surfaceContainerLow divide-y divide-m3-outlineVariant/40 overflow-hidden text-[13px]">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 px-4 py-3">
              <dt className="text-m3-onSurfaceVariant shrink-0">{row.label}</dt>
              <dd className="font-mono text-right text-m3-onSurface break-all">{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-2 gap-2.5 pb-2">
          <button
            type="button"
            onClick={toggleSuspend}
            className="m3-ripple-host flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-m3-secondaryContainer text-m3-onSecondaryContainer text-[14px] font-semibold hover:brightness-95"
          >
            <i className={`fa-solid ${card.suspended ? 'fa-play' : 'fa-pause'}`} />
            {card.suspended ? '再開' : '停止'}
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="m3-ripple-host flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-m3-errorContainer text-m3-onErrorContainer text-[14px] font-semibold hover:brightness-95"
          >
            <i className="fa-regular fa-trash-can" />
            削除
          </button>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={confirmOpen}
        icon="fa-regular fa-trash-can"
        title="カードを削除しますか？"
        confirmLabel="削除する"
        danger
        onConfirm={removeCard}
        onCancel={() => setConfirmOpen(false)}
      >
        「{card.id}」を削除します。
        <br />
        この操作は取り消せません。
      </ConfirmDialog>
    </>
  );
}
