import { useEffect, useState } from 'react';
import { ClaimShare } from './IssuePage';
import { SendMessagePanel } from '../components/SendMessagePanel';
import { api, errorMessage } from '../lib/api';
import { fmtDate } from '../lib/time';
import type { AdminCard } from '../lib/types';

const STATUS_LABEL: Record<AdminCard['status'], string> = {
  active: '有効',
  suspended: '一時停止',
  revoked: '失効',
};

export function CardsPage() {
  const [cards, setCards] = useState<AdminCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  // 登録コードを作り直した直後の表示
  const [reissued, setReissued] = useState<{ cardId: string; code: string; expiresAt: number } | null>(null);
  // メッセージを送るカード（開いている間は表の上にフォームを出す）
  const [messageTarget, setMessageTarget] = useState<AdminCard | null>(null);

  const load = async () => {
    try {
      const r = await api<{ cards: AdminCard[] }>('GET', '/api/admin/cards');
      setCards(r.cards);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const unlock = async (id: string) => {
    try {
      await api('POST', `/api/admin/cards/${id}/unlock`);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const reissue = async (id: string) => {
    if (!window.confirm('登録コードを作り直しますか？ 古いコードはすぐ使えなくなります。')) return;
    try {
      const r = await api<{ claim: { code: string; expiresAt: number } }>('POST', `/api/admin/cards/${id}/claim-code`, { claimDays: 7 });
      setReissued({ cardId: id, code: r.claim.code, expiresAt: r.claim.expiresAt });
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const setStatus = async (id: string, status: AdminCard['status']) => {
    if (status === 'revoked' && !window.confirm('このカードを失効させますか？')) return;
    try {
      await api('POST', `/api/admin/cards/${id}/status`, { status });
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <section className="panel">
      <h2>発行済みカード</h2>
      {error && <p className="error">{error}</p>}
      {messageTarget && (
        <div style={{ marginTop: 12 }}>
          <SendMessagePanel key={messageTarget.id} card={messageTarget} onClose={() => setMessageTarget(null)} />
        </div>
      )}
      {reissued && (
        <div style={{ marginTop: 12 }}>
          <p className="small muted">{reissued.cardId} の新しい登録コードです。</p>
          <ClaimShare code={reissued.code} expiresAt={reissued.expiresAt} />
        </div>
      )}
      <table style={{ marginTop: 12 }}>
        <thead>
          <tr>
            <th>ユーザー</th>
            <th>発行日</th>
            <th>期限</th>
            <th>状態</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((c) => (
            <tr key={c.id}>
              <td>{c.userId}</td>
              <td>{fmtDate(c.issuedAt)}</td>
              <td>{fmtDate(c.expiresAt)}</td>
              <td>
                <span className={`badge badge--${c.status === 'active' ? 'ok' : 'off'}`}>{STATUS_LABEL[c.status]}</span>
                {c.userPaused === 1 && <span className="badge">ユーザーが一時停止</span>}
                {c.lockedUntil && c.lockedUntil * 1000 > Date.now() && <span className="badge badge--off">PINロック中</span>}
                {c.userHidden === 1 && <span className="badge">ウォレット未登録</span>}
              </td>
              <td>
                <div className="row">
                  <button className="ghost" onClick={() => setMessageTarget(c)}>
                    メッセージ
                  </button>
                  {(c.failedAttempts > 0 || (c.lockedUntil && c.lockedUntil * 1000 > Date.now())) && (
                    <button className="ghost" onClick={() => unlock(c.id)}>
                      ロック解除
                    </button>
                  )}
                  {c.userHidden === 1 && (
                    <button className="ghost" onClick={() => reissue(c.id)}>
                      登録コードを再発行
                    </button>
                  )}
                  {c.status === 'active' && (
                    <button className="ghost" onClick={() => setStatus(c.id, 'suspended')}>
                      一時停止
                    </button>
                  )}
                  {c.status === 'suspended' && (
                    <button className="ghost" onClick={() => setStatus(c.id, 'active')}>
                      有効に戻す
                    </button>
                  )}
                  {c.status !== 'revoked' && (
                    <button className="ghost danger" onClick={() => setStatus(c.id, 'revoked')}>
                      失効
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {cards.length === 0 && (
            <tr>
              <td colSpan={5} className="muted">
                発行済みのカードはありません
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
