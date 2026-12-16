import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage, setToken } from '../lib/api';

export function RegisterPage() {
  const navigate = useNavigate();
  const [authKey, setAuthKey] = useState('');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== password2) {
      setError('パスワードが一致しません');
      return;
    }
    setBusy(true);
    try {
      const r = await api<{ token: string }>('POST', '/api/auth/register', { userId, password, authKey });
      setToken(r.token);
      navigate('/cards', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-center">
      <form className="panel form" onSubmit={submit}>
        <h1>新規登録</h1>
        <label>
          認証キー
          <input value={authKey} onChange={(e) => setAuthKey(e.target.value)} placeholder="PSK-XXXX-XXXX-XXXX-XXXX" autoCapitalize="characters" required />
        </label>
        <label>
          ユーザーID（3〜32文字・英数字 . _ -）
          <input value={userId} onChange={(e) => setUserId(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          パスワード（8文字以上）
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} required />
        </label>
        <label>
          パスワード（確認）
          <input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" minLength={8} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? '登録中…' : '登録する'}
        </button>
        <p className="muted small">
          登録済みの方は <Link to="/login">ログイン</Link>
        </p>
      </form>
    </div>
  );
}
