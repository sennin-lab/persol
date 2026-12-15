import { useNavigate } from 'react-router-dom';
import { AccessCard } from '../components/card/AccessCard';
import { CardInfoSheet } from '../components/card/CardInfoSheet';
import { useFeedback } from '../hooks/useFeedback';
import { useSwipe } from '../hooks/useSwipe';
import { useState } from 'react';
import { useAppStore } from '../store/AppContext';

export function HomePage() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const feedback = useFeedback();
  const [infoOpen, setInfoOpen] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);

  const card = state.cards.find((c) => c.key === state.activeCardId) ?? state.cards[0];
  const index = Math.max(0, state.cards.findIndex((c) => c.key === card?.key));
  const count = state.cards.length;
  const showIndicator = count > 1 && !state.settings.hideSwitcher;

  // 左スワイプ：次のカード / 右スワイプ：前のカード（端は循環）
  const swipe = useSwipe((dir) => {
    if (count < 2) return;
    const targetIndex = dir === 'left' ? (index + 1) % count : (index - 1 + count) % count;
    const target = state.cards[targetIndex];
    if (!target) return;
    feedback('tap');
    setDirection(dir === 'left' ? 'next' : 'prev');
    dispatch({ type: 'card/setActive', key: target.key });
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
          <i className="fa-solid fa-plus mr-1.5" />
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
        {/* key を変えて、切替時にスライドアニメーションを再生する */}
        <div
          key={card.key}
          className={`card-slot ${direction === 'next' ? 'slide-next' : direction === 'prev' ? 'slide-prev' : ''}`}
        >
          <AccessCard card={card} onTap={flip} />
        </div>

        {/* 中央寄せ：停止中の表示 → カード情報ボタン */}
        <div className="flex flex-col items-center gap-2">
          {card.suspended && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-surfaceContainerHighest text-[12px] font-semibold text-m3-onSurfaceVariant">
              <i className="fa-solid fa-pause" />
              停止中
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              feedback('tap');
              setInfoOpen(true);
            }}
            className="m3-ripple-host inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-m3-surfaceContainerLow hover:bg-m3-surfaceContainer text-[12px] font-semibold text-m3-primary"
          >
            <i className="fa-solid fa-circle-info" />
            カード情報
          </button>
        </div>

        {showIndicator && (
          <>
            <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
              {state.cards.map((c, i) => (
                <span
                  key={c.key}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === index ? 'w-5 bg-m3-primary' : 'w-1.5 bg-m3-outlineVariant'
                  }`}
                />
              ))}
            </div>
            <p className="text-center text-[11px] text-m3-onSurfaceVariant">左右にスワイプして切り替え</p>
          </>
        )}
      </div>

      <CardInfoSheet card={card} open={infoOpen} onClose={() => setInfoOpen(false)} />
    </>
  );
}
