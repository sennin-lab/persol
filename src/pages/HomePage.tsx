import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AccessCard } from '../components/card/AccessCard';
import { CardPickerSheet } from '../components/card/CardPickerSheet';
import { useFeedback } from '../hooks/useFeedback';
import { cardSubtitle } from '../lib/format';
import { notify } from '../lib/snackbar';
import { useAppStore } from '../store/AppContext';

export function HomePage() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const feedback = useFeedback();
  const [pickerOpen, setPickerOpen] = useState(false);

  const card = state.cards.find((c) => c.key === state.activeCardId) ?? state.cards[0];

  if (!card) {
    return (
      <div className="p-8 rounded-[28px] bg-m3-surfaceContainerLow text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-m3-primaryContainer text-m3-onPrimaryContainer flex items-center justify-center text-xl mx-auto">
          <i className="fa-solid fa-id-card" />
        </div>
        <div className="text-[15px] font-semibold text-m3-onSurface">カード未登録</div>
        <button
          type="button"
          onClick={() => navigate('/register')}
          className="m3-ripple-host px-6 py-2.5 rounded-full bg-m3-primary text-m3-onPrimary text-[13px] font-semibold"
        >
          <i className="fa-solid fa-qrcode mr-1.5" />
          QRで登録
        </button>
      </div>
    );
  }

  const flip = () => {
    feedback('flip');
    dispatch({ type: 'card/flip', key: card.key });
  };

  const remove = () => {
    feedback('tap');
    dispatch({ type: 'card/delete', key: card.key });
    notify('カードを削除しました');
  };

  return (
    <>
      {state.cards.length > 1 && (
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="m3-ripple-host w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-m3-surfaceContainerLow hover:bg-m3-surfaceContainer border border-m3-outlineVariant/50 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-m3-secondaryContainer text-m3-onSecondaryContainer flex items-center justify-center text-xs shrink-0">
              <i className="fa-solid fa-id-card" />
            </div>
            <div className="truncate">
              <div className="text-[13px] font-bold text-m3-onSurface truncate">{card.id}</div>
              <div className="font-mono text-[11px] text-m3-onSurfaceVariant truncate">{cardSubtitle(card)}</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-m3-primary shrink-0 ml-2">
            切替
            <i className="fa-solid fa-chevron-down text-xs" />
          </span>
        </button>
      )}

      <AccessCard card={card} onTap={flip} />

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/auth')}
          className="m3-ripple-host flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl bg-m3-secondaryContainer hover:brightness-95 text-m3-onSecondaryContainer"
        >
          <i className="fa-solid fa-shield-halved text-base" />
          <span className="text-[12px] font-semibold">本人認証</span>
        </button>
        <button
          type="button"
          onClick={remove}
          className="m3-ripple-host flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl bg-m3-surfaceContainerLow hover:bg-m3-errorContainer/70 text-m3-onSurfaceVariant hover:text-m3-onErrorContainer"
        >
          <i className="fa-regular fa-trash-can text-base" />
          <span className="text-[12px] font-medium">削除</span>
        </button>
      </div>

      {pickerOpen && (
        <CardPickerSheet
          cards={state.cards}
          activeId={card.key}
          onSelect={(key) => {
            feedback('tap');
            dispatch({ type: 'card/setActive', key });
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </>
  );
}
