import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AccessCard } from '../components/card/AccessCard';
import { CardInfoSheet } from '../components/card/CardInfoSheet';
import { useFeedback } from '../hooks/useFeedback';
import { useSwipe } from '../hooks/useSwipe';
import { cardStateLabel } from '../components/card/CardListItem';
import { useAppStore } from '../store/AppContext';

export function HomePage() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const feedback = useFeedback();
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoMode, setInfoMode] = useState<'info' | 'pin'>('info');
  // 開くたびに作り直して、開いた時の画面を確実に反映する
  const [infoSession, setInfoSession] = useState(0);
  const openInfo = (mode: 'info' | 'pin') => {
    feedback('tap');
    setInfoMode(mode);
    setInfoSession((n) => n + 1);
    setInfoOpen(true);
  };
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);

  const card = state.cards.find((c) => c.key === state.activeCardId) ?? state.cards[0];
  const index = Math.max(0, state.cards.findIndex((c) => c.key === card?.key));
  const count = state.cards.length;
  const showIndicator = count > 1 && !state.settings.hideSwitcher;

  const select = (targetIndex: number, dir: 'next' | 'prev') => {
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
      <div className="space-y-4 rounded-[28px] bg-m3-surfaceContainerLow p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-m3-primaryContainer text-xl text-m3-onPrimaryContainer">
          <i className="fa-solid fa-id-card" />
        </div>
        <div className="text-[15px] font-semibold text-m3-onSurface">
          {state.cardsLoaded ? 'ウォレットにカードはありません' : '読み込み中…'}
        </div>
        {state.cardsLoaded && (
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="m3-ripple-host rounded-full bg-m3-primary px-6 py-2.5 text-[13px] font-semibold text-m3-onPrimary"
          >
            <i className="fa-solid fa-qrcode mr-1.5" />
            QRで登録
          </button>
        )}
      </div>
    );
  }

  const flip = () => {
    feedback('flip');
    dispatch({ type: 'card/flip', key: card.key });
  };

  const state_ = cardStateLabel(card);

  return (
    <>
      <div className="flex touch-pan-y select-none flex-col gap-4" {...swipe}>
        {/* key を変えて、切替時にスライドアニメーションを再生する */}
        <div
          key={card.key}
          className={`card-slot ${direction === 'next' ? 'slide-next' : direction === 'prev' ? 'slide-prev' : ''}`}
        >
          <AccessCard card={card} onTap={flip} />
        </div>

        {/* 管理者から配布された直後など、PINが未設定の時は設定を促す */}
        {!card.hasPin && (
          <div className="m3-view-enter flex items-center justify-between gap-3 rounded-[20px] bg-m3-primaryContainer px-4 py-3 text-m3-onPrimaryContainer">
            <div className="min-w-0">
              <div className="text-[13px] font-bold">PINを設定してください</div>
              <div className="text-[11px] opacity-80">認証の前に、4桁のPINを決めてください</div>
            </div>
            <button
              type="button"
              onClick={() => openInfo('pin')}
              className="m3-ripple-host shrink-0 rounded-full bg-m3-primary px-4 py-2 text-[12px] font-semibold text-m3-onPrimary"
            >
              PINを設定
            </button>
          </div>
        )}

        {/* 中央寄せ：状態の表示 → カード情報ボタン */}
        <div className="flex flex-col items-center gap-2">
          {state_ !== '有効' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-m3-surfaceContainerHighest px-3 py-1 text-[12px] font-semibold text-m3-onSurfaceVariant">
              <i className="fa-solid fa-circle-info" />
              {state_}
            </span>
          )}
          <button
            type="button"
            onClick={() => openInfo('info')}
            className="m3-ripple-host inline-flex items-center gap-1.5 rounded-full bg-m3-surfaceContainerLow px-4 py-2 text-[12px] font-semibold text-m3-primary hover:bg-m3-surfaceContainer"
          >
            <i className="fa-solid fa-circle-info" />
            カード情報
          </button>
        </div>

        {count > 1 && (
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="前のカード"
              onClick={() => select((index - 1 + count) % count, 'prev')}
              className="m3-ripple-host flex h-10 w-10 items-center justify-center rounded-full bg-m3-surfaceContainerLow text-m3-onSurface hover:bg-m3-surfaceContainer"
            >
              <i className="fa-solid fa-chevron-left" />
            </button>
            {showIndicator && (
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {state.cards.map((c, i) => (
                  <span
                    key={c.key}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      i === index ? 'w-5 bg-m3-primary' : 'w-1.5 bg-m3-outlineVariant'
                    }`}
                  />
                ))}
              </div>
            )}
            <button
              type="button"
              aria-label="次のカード"
              onClick={() => select((index + 1) % count, 'next')}
              className="m3-ripple-host flex h-10 w-10 items-center justify-center rounded-full bg-m3-surfaceContainerLow text-m3-onSurface hover:bg-m3-surfaceContainer"
            >
              <i className="fa-solid fa-chevron-right" />
            </button>
          </div>
        )}
        {showIndicator && count > 1 && (
          <p className="text-center text-[11px] text-m3-onSurfaceVariant">左右にスワイプ、または矢印で切り替え</p>
        )}
      </div>

      <CardInfoSheet
        key={infoSession}
        card={card}
        open={infoOpen}
        initialMode={infoMode}
        onClose={() => setInfoOpen(false)}
      />
    </>
  );
}
