import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { cardStateLabel } from '../card/CardListItem';
import { useFeedback } from '../../hooks/useFeedback';
import { api, errorMessage } from '../../lib/api';
import { cardSubtitle } from '../../lib/format';
import { notify } from '../../lib/snackbar';
import { syncCards } from '../../lib/sync';
import { useAppStore } from '../../store/AppContext';

export function CardManagement() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const feedback = useFeedback();
  const [target, setTarget] = useState<{ id: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const removeConfirmed = async () => {
    if (!target) return;
    try {
      await api('DELETE', `/api/cards/${target.id}`);
      feedback('tap');
      notify('ウォレットから削除しました');
      await syncCards(dispatch);
    } catch (e) {
      setError(errorMessage(e));
    }
    setTarget(null);
  };

  return (
    <>
      <div className="flex items-center justify-between px-1 pt-2">
        <span className="text-[12px] font-semibold text-m3-onSurfaceVariant">カード管理</span>
        <button
          type="button"
          onClick={() => navigate('/register')}
          className="m3-ripple-host inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold text-m3-primary hover:bg-m3-primary/10"
        >
          <i className="fa-solid fa-plus" />
          登録コードで追加
        </button>
      </div>

      <div className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] bg-m3-surfaceContainerLow">
        {state.cards.length === 0 && (
          <div className="px-4 py-3.5 text-[13px] text-m3-onSurfaceVariant">
            {state.cardsLoaded ? 'ウォレットにカードはありません' : '読み込み中…'}
          </div>
        )}
        {state.cards.map((card) => (
          <div key={card.key} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold text-m3-onSurface">{card.id}</div>
              <div className="truncate font-mono text-[11px] text-m3-onSurfaceVariant">
                {cardSubtitle(card)} · {cardStateLabel(card)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTarget({ id: card.id })}
              aria-label={`${card.id} をウォレットから削除`}
              className="m3-ripple-host flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-m3-error hover:bg-m3-errorContainer/70"
            >
              <i className="fa-regular fa-trash-can" />
            </button>
          </div>
        ))}
      </div>
      {error && <p className="px-1 text-[12px] font-medium text-m3-error">{error}</p>}

      <ConfirmDialog
        open={target !== null}
        icon="fa-regular fa-trash-can"
        title="ウォレットから削除しますか？"
        confirmLabel="削除する"
        danger
        onConfirm={() => void removeConfirmed()}
        onCancel={() => setTarget(null)}
      >
        「{target?.id}」をこの端末から外します。登録コードがあれば戻せます。
      </ConfirmDialog>
    </>
  );
}
