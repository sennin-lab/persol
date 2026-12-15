import { useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { PassCard } from '../../types';
import { CardListItem } from './CardListItem';

interface CardPickerSheetProps {
  cards: PassCard[];
  activeId: string | null;
  onSelect: (key: string) => void;
  onClose: () => void;
}

const CLOSE_THRESHOLD = 65;

export function CardPickerSheet({ cards, activeId, onSelect, onClose }: CardPickerSheetProps) {
  const [drag, setDrag] = useState<{ startY: number; dy: number } | null>(null);

  const handleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ startY: e.clientY, dy: 0 });
  };

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    setDrag((d) => (d ? { ...d, dy: Math.max(0, e.clientY - d.startY) } : d));
  };

  const handleUp = () => {
    if (drag && drag.dy > CLOSE_THRESHOLD) onClose();
    setDrag(null);
  };

  return (
    <div id="custom-card-sheet">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] m3-scrim-enter" onClick={onClose} />
      <div className="m3-sheet-enter relative z-10 w-full">
        <div
          className="sheet-panel space-y-3"
          style={{
            transform: `translate3d(0, ${drag?.dy ?? 0}px, 0)`,
            transition: drag ? 'none' : 'transform 0.28s cubic-bezier(0.05, 0.7, 0.1, 1)',
          }}
        >
          <div
            className="py-1.5 -mt-0.5 cursor-grab touch-none"
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
          >
            <div className="w-9 h-1 rounded-full bg-m3-outlineVariant mx-auto" />
          </div>

          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-[16px] font-bold tracking-tight text-m3-onSurface">カードを選択</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className="m3-ripple-host w-9 h-9 rounded-full bg-m3-surfaceContainer/70 hover:bg-m3-surfaceContainer flex items-center justify-center text-m3-onSurfaceVariant"
            >
              <i className="fa-solid fa-xmark text-sm" />
            </button>
          </div>

          <div className="space-y-2 max-h-[290px] overflow-y-auto no-scrollbar pb-1">
            {cards.map((card) => (
              <CardListItem
                key={card.key}
                card={card}
                selected={card.key === activeId}
                onClick={() => onSelect(card.key)}
                trailing={
                  card.key === activeId ? (
                    <i className="fa-solid fa-circle-check text-m3-primary text-base shrink-0 ml-2" />
                  ) : null
                }
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
