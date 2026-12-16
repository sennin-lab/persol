import type { ReactNode } from 'react';
import { cardSubtitle } from '../../lib/format';
import type { WalletCard } from '../../types';

interface CardListItemProps {
  card: WalletCard;
  selected: boolean;
  onClick: () => void;
  trailing?: ReactNode;
}

/** 状態の表示（管理者の停止・ユーザーの一時停止・PIN未設定など） */
export function cardStateLabel(card: WalletCard): string {
  if (card.status === 'revoked') return '失効';
  if (card.status === 'suspended') return '管理者により停止中';
  if (card.expired) return '期限切れ';
  if (card.lockedUntil) return 'ロック中';
  if (card.paused) return '一時停止中';
  if (!card.hasPin) return 'PIN未設定';
  return '有効';
}

export function CardListItem({ card, selected, onClick, trailing }: CardListItemProps) {
  const usable = cardStateLabel(card) === '有効';
  const iconTone = !usable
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
          <i className={`fa-solid ${usable ? 'fa-id-card' : 'fa-lock'}`} />
        </div>
        <div className="truncate">
          <div className="text-[14px] font-bold truncate">{card.id}</div>
          <div className="font-mono text-[11px] opacity-75 truncate">
            {cardSubtitle(card)} · {cardStateLabel(card)}
          </div>
        </div>
      </div>
      {trailing}
    </button>
  );
}
