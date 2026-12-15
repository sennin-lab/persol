import { useLayoutEffect, useRef, useState } from 'react';
import { CARD_H_PX, CARD_W_PX } from '../../constants/app';
import { useCardTilt } from '../../hooks/useCardTilt';
import type { PassCard } from '../../types';
import { CardQR } from './CardQR';

interface AccessCardProps {
  card: PassCard;
  onTap: () => void;
}

export function AccessCard({ card, onTap }: AccessCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // 表示幅に合わせて縮小（レイアウト高さ＝表示高さになり余白は出ない）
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

  return (
    <div ref={stageRef} className="w-full">
      <div className="id1-fit" style={{ width: CARD_W_PX * scale, height: CARD_H_PX * scale }}>
        <div className="id1-inner" style={{ transform: `scale(${scale})` }}>
          <div ref={tiltRef} className="id1-tilt-wrapper">
            <div className={`id1-flipper ${card.flipped ? 'is-flipped' : ''}`}>
              <div className="card front id1-face id1-front">
                <div className="front-title">{card.title}</div>
                <div className="front-line" />
                <div className="front-qr">
                  <CardQR value={card.qr} />
                </div>
                <div className="front-id">{card.id}</div>
              </div>

              <div className="card back id1-face id1-back">
                <div className="back-header">
                  <span className="back-heading">発行情報</span>
                  <span className="back-label">ACCESS PASS</span>
                </div>
                <div className="back-company">{card.company}</div>
                <div className="back-overview">{`${card.overview}\n\n${card.rules}`}</div>
                <div className="back-divider" />
                <div className="back-meta">
                  <div>発行日：{card.issueDate}</div>
                  <div>有効期限：{card.exp || '指定なし'}</div>
                </div>
                <div className="back-contact">
                  {card.issuerInfo}　{card.contact}
                </div>
                <div className="back-footer">
                  <span>発行会社公式アクセス許可証</span>
                  <span>ID：{card.id}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
