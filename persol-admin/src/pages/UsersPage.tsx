import { useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { fmtDate } from '../lib/time';
import type { AdminUser } from '../lib/types';

export function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const r = await api<{ users: AdminUser[] }>('GET', '/api/admin/users');
      setUsers(r.users);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const toggle = async (u: AdminUser) => {
    const msg = u.disabled ? `${u.userId} を再び有効にしますか？` : `${u.userId} を停止しますか？`;
    if (!window.confirm(msg)) return;
    try {
      await api('POST', `/api/admin/users/${u.userId}/status`, { disabled: !u.disabled });
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <section className="panel">
      <h2>ユーザー</h2>
      {error && <p className="error">{error}</p>}
      <table style={{ marginTop: 12 }}>
        <thead>
          <tr>
            <th>ユーザーID</th>
            <th>登録日</th>
            <th>状態</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.userId}>
              <td>{u.userId}</td>
              <td>{fmtDate(u.createdAt)}</td>
              <td>
                <span className={`badge badge--${u.disabled ? 'off' : 'ok'}`}>{u.disabled ? '停止中' : '有効'}</span>
              </td>
              <td>
                <button className="ghost" onClick={() => toggle(u)}>
                  {u.disabled ? '再開' : '停止'}
                </button>
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={4} className="muted">
                ユーザーはまだいません
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
