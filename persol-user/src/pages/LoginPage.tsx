import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell, Field } from '../components/auth/AuthShell';
import { api, errorMessage, setToken } from '../lib/api';
import { getPendingClaim } from '../lib/claim';
import { syncCards } from '../lib/sync';
import { setOnboarded } from '../lib/storage';
import { useAppStore } from '../store/AppContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { dispatch } = useAppStore();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ token: string }>('POST', '/api/auth/login', { userId, password });
      setToken(r.token);
      setOnboarded();
      await syncCards(dispatch);
      navigate(getPendingClaim() ? '/register' : '/home', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="ログイン"
      footer={
        <p className="text-center text-[13px] text-m3-onSurfaceVariant">
          はじめての方は <Link to="/signup" className="font-semibold text-m3-primary">新規登録</Link>（認証キーが必要です）
        </p>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <Field label="ユーザーID" value={userId} onChange={setUserId} autoComplete="username" required />
        <Field
          label="パスワード"
          value={password}
          onChange={setPassword}
          type="password"
          autoComplete="current-password"
          required
        />
        {error && <p className="text-[13px] font-medium text-m3-error">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="m3-ripple-host w-full rounded-full bg-m3-primary py-3.5 text-[15px] font-semibold text-m3-onPrimary shadow-md disabled:opacity-50"
        >
          {busy ? '確認中…' : 'ログイン'}
        </button>
      </form>
    </AuthShell>
  );
}
