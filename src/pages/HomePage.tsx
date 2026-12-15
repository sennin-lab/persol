import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AccessCard } from '../components/card/AccessCard';
import { CardInfoSheet } from '../components/card/CardInfoSheet';
import { CardPickerSheet } from '../components/card/CardPickerSheet';
import { useFeedback } from '../hooks/useFeedback';
import { useSwipe } from '../hooks/useSwipe';
import { cardSubtitle } from '../lib/format';
import { useAppStore } from '../store/AppContext';

export function HomePage() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const feedback = useFeedback();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);

  const card = state.cards.find((c) => c.key === state.activeCardId) ?? state.cards[0];
  const index = Math.max(0, state.cards.findIndex((c) => c.key === card?.key));
  const count = state.cards.length;

  const select = (targetIndex: number, dir: 'next' | 'prev' | null) => {
    const target = state.cards[targetIndex];
    if (!target) return;
    feedback('tap');
    setDirection(dir);
    dispatch({ type: 'card/setActive', key: target.key });
  };

  // 左スワイプ：次のカード / 右スワイプ：前のカード（端は循環）
  const swipe = useSwipe((dir) => {
    if (count < 2) return;
    if (dir === 'left') select((index + 1) % count, 'next');
    else select((index - 1 + count) % count, 'prev');
  });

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

  return (
    <>
      <div className="flex flex-col gap-4 touch-pan-y select-none" {...swipe}>
        {count > 1 && (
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

        {/* key を変えて、切替時にスライドアニメーションを再生する */}
        <div
          key={card.key}
          className={`card-slot ${direction === 'next' ? 'slide-next' : direction === 'prev' ? 'slide-prev' : ''}`}
        >
          <AccessCard card={card} onTap={flip} />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            {card.suspended && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-surfaceContainerHighest text-[12px] font-semibold text-m3-onSurfaceVariant">
                <i className="fa-solid fa-pause" />
                停止中
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              feedback('tap');
              setInfoOpen(true);
            }}
            className="m3-ripple-host inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-m3-surfaceContainerLow hover:bg-m3-surfaceContainer text-[12px] font-semibold text-m3-primary"
          >
            <i className="fa-solid fa-circle-info" />
            カード情報
          </button>
        </div>

        {count > 1 && (
          <div className="flex items-center justify-center gap-1.5">
            {state.cards.map((c, i) => (
              <button
                key={c.key}
                type="button"
                aria-label={`${c.id} に切替`}
                onClick={() => select(i, i > index ? 'next' : 'prev')}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  i === index ? 'w-5 bg-m3-primary' : 'w-1.5 bg-m3-outlineVariant'
                }`}
              />
            ))}
          </div>
        )}

        {count > 1 && (
          <p className="text-center text-[11px] text-m3-onSurfaceVariant">左右にスワイプして切り替え</p>
        )}
      </div>

      {pickerOpen && (
        <CardPickerSheet
          cards={state.cards}
          activeId={card.key}
          onSelect={(key) => {
            const i = state.cards.findIndex((c) => c.key === key);
            setPickerOpen(false);
            select(i, null);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      <CardInfoSheet card={card} open={infoOpen} onClose={() => setInfoOpen(false)} />
    </>
  );
}
