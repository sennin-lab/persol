import { QRCodeSVG } from 'qrcode.react';
import { fmtDate } from '../lib/time';
import type { UserCard } from '../lib/types';

const STATUS_NOTE: Record<UserCard['status'], string> = {
  active: '',
  suspended: 'このカードは現在一時停止中です',
  revoked: 'このカードは失効しました',
};

export function PassCard({ card }: { card: UserCard }) {
  const d = card.design;
  const expired = card.expiresAt !== null && card.expiresAt <= Date.now() / 1000;
  const usable = card.status === 'active' && !expired;

  return (
    <article
      className={`pass ${usable ? '' : 'pass--inactive'}`}
      style={{ background: d.bgColor || '#1c1b1f', color: d.textColor || '#ffffff' }}
    >
      <header className="pass__head">
        <span style={{ color: d.accentColor || '#d0bcff' }}>{d.company}</span>
        {d.logoUrl && <img src={d.logoUrl} alt="" />}
      </header>
      <h2>{d.title}</h2>
      {d.overview && <p className="pass__overview">{d.overview}</p>}
      {d.rules && <pre className="pass__rules">{d.rules}</pre>}
      <footer className="pass__foot">
        <span>有効期限: {expired ? '期限切れ' : fmtDate(card.expiresAt)}</span>
        <span>発行日: {fmtDate(card.issuedAt)}</span>
      </footer>

      {usable ? (
        <div className="pass__qr">
          <QRCodeSVG value={card.qr} size={180} includeMargin level="M" />
        </div>
      ) : (
        <p className="pass__note">{expired ? 'このカードは期限切れです' : STATUS_NOTE[card.status]}</p>
      )}
      {d.contact && <p className="pass__contact">{d.contact}</p>}
    </article>
  );
}
