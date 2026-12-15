import { useNavigate } from 'react-router-dom';
import { useFeedback } from '../../hooks/useFeedback';
import { cardSubtitle } from '../../lib/format';
import { notify } from '../../lib/snackbar';
import { useAppStore } from '../../store/AppContext';

export function CardManagement() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const feedback = useFeedback();

  const remove = (key: string, id: string) => {
    if (!window.confirm(`${id} を削除しますか？`)) return;
    feedback('tap');
    dispatch({ type: 'card/delete', key });
    notify('カードを削除しました');
  };

  const unlock = (key: string) => {
    feedback('scan');
    dispatch({ type: 'card/unlock', key });
    notify('ロックを解除しました', 'ok');
  };

  return (
    <>
      <div className="flex items-center justify-between px-1 pt-2">
        <span className="text-[12px] font-semibold text-m3-onSurfaceVariant">カード管理</span>
        <button
          type="button"
          onClick={() => navigate('/register')}
          className="m3-ripple-host px-3 py-1 rounded-full text-[12px] font-semibold text-m3-primary hover:bg-m3-primary/10 inline-flex items-center gap-1.5"
        >
          <i className="fa-solid fa-plus" />
          追加
        </button>
      </div>

      <div className="rounded-[24px] bg-m3-surfaceContainerLow overflow-hidden divide-y divide-m3-outlineVariant/40">
        {state.cards.length === 0 && (
          <div className="px-4 py-3.5 text-[13px] text-m3-onSurfaceVariant">登録されたカードはありません</div>
        )}

        {state.cards.map((card) => (
          <div key={card.key} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-m3-onSurface truncate">{card.id}</div>
              <div className="font-mono text-[11px] text-m3-onSurfaceVariant truncate">
                {cardSubtitle(card)}
                {card.locked ? ' · ロック中' : ''}{card.suspended ? ' · 停止中' : ''}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {card.locked && (
                <button
                  type="button"
                  onClick={() => unlock(card.key)}
                  className="m3-ripple-host px-3 py-1.5 rounded-full text-[12px] font-semibold text-m3-primary hover:bg-m3-primary/10"
                >
                  ロック解除
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(card.key, card.id)}
                aria-label={`${card.id} を削除`}
                className="m3-ripple-host w-9 h-9 rounded-full text-m3-error hover:bg-m3-errorContainer/70 flex items-center justify-center"
              >
                <i className="fa-regular fa-trash-can" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
