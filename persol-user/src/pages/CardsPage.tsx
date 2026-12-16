import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PassCard } from '../components/PassCard';
import { api, clearToken, errorMessage } from '../lib/api';
import type { UserCard } from '../lib/types';

export function CardsPage() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<UserCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const r = await api<{ cards: UserCard[] }>('GET', '/api/cards');
      setCards(r.cards);
    } catch (e) {
      setError(errorMessage(e));
      setCards([]);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const logout = async () => {
    try {
      await api('POST', '/api/auth/logout');
    } catch {
      /* 失敗しても端末側のトークンは消す */
    }
    clearToken();
    navigate('/login', { replace: true });
  };

  return (
    <div className="page">
      <header className="app-head">
        <strong>マイカード</strong>
        <div className="row">
          <button className="ghost" onClick={load}>
            更新
          </button>
          <button className="ghost" onClick={logout}>
            ログアウト
          </button>
        </div>
      </header>

      {error && <p className="error">{error}</p>}
      {cards === null && <p className="muted">読み込み中…</p>}
      {cards?.length === 0 && !error && <p className="muted">発行されたカードはまだありません</p>}
      <div className="cards">
        {cards?.map((c) => (
          <PassCard key={c.id} card={c} />
        ))}
      </div>
    </div>
  );
}
