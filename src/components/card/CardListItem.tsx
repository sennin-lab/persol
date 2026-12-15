import type { ReactNode } from 'react';
import { cardSubtitle } from '../../lib/format';
import type { PassCard } from '../../types';

interface CardListItemProps {
  card: PassCard;
  selected: boolean;
  onClick: () => void;
  trailing?: ReactNode;
}

export function CardListItem({ card, selected, onClick, trailing }: CardListItemProps) {
  const iconTone = card.locked
    ? 'bg-m3-errorContainer text-m3-onErrorContainer'
    : selected
      ? 'bg-m3-primary text-m3-onPrimary'
      : 'bg-m3-primaryContainer text-m3-onPrimaryContainer';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`m3-ripple-host w-full flex items-center justify-between px-4 py-3.5 rounded-[20px] text-left border transition ${
        selected
          ? 'bg-m3-secondaryContainer border-transparent text-m3-onSecondaryContainer'
          : 'bg-m3-surfaceContainerLowest border-m3-outlineVariant/60 hover:bg-m3-surfaceContainer text-m3-onSurface'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm shrink-0 ${iconTone}`}>
          <i className={`fa-solid ${card.locked ? 'fa-lock' : 'fa-id-card'}`} />
        </div>
        <div className="truncate">
          <div className="text-[14px] font-bold truncate">{card.id}</div>
          <div className="font-mono text-[11px] opacity-75 truncate">
            {cardSubtitle(card)}
            {card.locked ? ' · ロック中' : ''}{card.suspended ? ' · 停止中' : ''}
          </div>
        </div>
      </div>
      {trailing}
    </button>
  );
}
