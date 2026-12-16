import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CARD_H_PX, CARD_W_PX } from '../../constants/app';
import { useCardTilt } from '../../hooks/useCardTilt';
import { buildFaceDoc } from '../../lib/template';
import type { WalletCard } from '../../types';

interface AccessCardProps {
  card: WalletCard;
  onTap: () => void;
}

/** 表示状態の説明（停止・期限切れなど） */
function inactiveNote(card: WalletCard): string {
  if (card.status === 'revoked') return '失効しています';
  if (card.status === 'suspended') return '管理者により停止中';
  if (card.expired) return '期限切れ';
  if (card.paused) return '一時停止中';
  return '';
}

/**
 * 表示するカード。デザインは管理者が登録した HTML テンプレートで、
 * 表面・裏面を sandbox の iframe に描く（スクリプトは動かない）。
 */
export function AccessCard({ card, onTap }: AccessCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / CARD_W_PX));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useCardTilt(tiltRef, onTap);

  const front = useMemo(
    () => buildFaceDoc(card.design, card, 'front'),
    [card.design, card.id, card.qr, card.issuedAt, card.expiresAt],
  );
  const back = useMemo(
    () => buildFaceDoc(card.design, card, 'back'),
    [card.design, card.id, card.qr, card.issuedAt, card.expiresAt],
  );

  const note = inactiveNote(card);

  return (
    <div ref={stageRef} className="w-full">
      <div className="id1-fit" style={{ width: CARD_W_PX * scale, height: CARD_H_PX * scale }}>
        <div className="id1-inner" style={{ transform: `scale(${scale})` }}>
          <div ref={tiltRef} className="id1-tilt-wrapper">
            <div className={`id1-flipper ${card.flipped ? 'is-flipped' : ''}`}>
              <div className="card id1-face id1-front">
                <iframe title="カードの表面" sandbox="" srcDoc={front} className="card-frame" />
                {note && <div className="card-veil">{note}</div>}
              </div>
              <div className="card id1-face id1-back">
                <iframe title="カードの裏面" sandbox="" srcDoc={back} className="card-frame" />
                {note && <div className="card-veil">{note}</div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
