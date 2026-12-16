import { useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../lib/api';
import { dateToEpoch, fmtDate } from '../lib/time';
import type { AuthKey } from '../lib/types';

interface CreateResult {
  id: string;
  authKey: string;
  maxUses: number;
  expiresAt: number | null;
}

function keyStatus(k: AuthKey): { label: string; kind: 'ok' | 'off' } {
  if (k.revoked === 1) return { label: '無効化', kind: 'off' };
  if (k.expires_at !== null && k.expires_at <= Date.now() / 1000) return { label: '期限切れ', kind: 'off' };
  if (k.used_count >= k.max_uses) return { label: '使用済み', kind: 'off' };
  return { label: '有効', kind: 'ok' };
}

export function AuthKeysPage() {
  const [keys, setKeys] = useState<AuthKey[]>([]);
  const [note, setNote] = useState('');
  const [maxUses, setMaxUses] = useState(1);
  const [expires, setExpires] = useState('');
  const [issued, setIssued] = useState<CreateResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const r = await api<{ authKeys: AuthKey[] }>('GET', '/api/admin/auth-keys');
      setKeys(r.authKeys);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCopied(false);
    try {
      const r = await api<CreateResult>('POST', '/api/admin/auth-keys', {
        note: note || undefined,
        maxUses,
        expiresAt: dateToEpoch(expires),
      });
      setIssued(r);
      setNote('');
      setExpires('');
      setMaxUses(1);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const revoke = async (id: string) => {
    if (!window.confirm('この認証キーを無効化しますか？ 元に戻せません。')) return;
    try {
      await api('POST', `/api/admin/auth-keys/${id}/revoke`);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const copy = async () => {
    if (!issued) return;
    await navigator.clipboard?.writeText(issued.authKey);
    setCopied(true);
  };

  return (
    <div className="stack">
      <section className="panel">
        <h2>認証キーを発行</h2>
        <form className="row wrap" onSubmit={create} style={{ marginTop: 12 }}>
          <label className="grow">
            メモ（誰に渡すか）
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
          </label>
          <label>
            使用回数
            <input type="number" min={1} max={100} value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} />
          </label>
          <label>
            有効期限（任意）
            <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </label>
          <button type="submit">発行</button>
        </form>

        {issued && (
          <div className="issued-key">
            <p>
              <strong>この認証キーは今だけ表示されます。</strong>ユーザーに伝えてください。
            </p>
            <code>{issued.authKey}</code>
            <div className="row">
              <button onClick={copy}>{copied ? 'コピーしました' : 'コピー'}</button>
              <button className="ghost" onClick={() => setIssued(null)}>
                閉じる
              </button>
            </div>
          </div>
        )}
        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel">
        <h2>認証キー一覧</h2>
        <table>
          <thead>
            <tr>
              <th>メモ</th>
              <th>使用</th>
              <th>期限</th>
              <th>状態</th>
              <th>作成</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const st = keyStatus(k);
              return (
                <tr key={k.id}>
                  <td>{k.note || '—'}</td>
                  <td>
                    {k.used_count} / {k.max_uses}
                  </td>
                  <td>{fmtDate(k.expires_at)}</td>
                  <td>
                    <span className={`badge badge--${st.kind}`}>{st.label}</span>
                  </td>
                  <td>{fmtDate(k.created_at)}</td>
                  <td>
                    {k.revoked !== 1 && (
                      <button className="ghost danger" onClick={() => revoke(k.id)}>
                        無効化
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {keys.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
                  まだ発行されていません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
