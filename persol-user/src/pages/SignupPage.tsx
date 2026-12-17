import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell, Field } from '../components/auth/AuthShell';
import { api, errorMessage, setToken } from '../lib/api';
import { getPendingClaim } from '../lib/claim';
import { syncCards } from '../lib/sync';
import { setOnboarded } from '../lib/storage';
import { useAppStore } from '../store/AppContext';

export function SignupPage() {
  const navigate = useNavigate();
  const { dispatch } = useAppStore();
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
      title="新規登録"
      footer={
        <p className="text-center text-[13px] text-m3-onSurfaceVariant">
          登録済みの方は <Link to="/login" className="font-semibold text-m3-primary">ログイン</Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <Field label="認証キー" value={authKey} onChange={setAuthKey} placeholder="PSK-XXXX-XXXX-XXXX-XXXX" required />
        <Field label="ユーザーID（3〜32文字・英数字 . _ -）" value={userId} onChange={setUserId} autoComplete="username" required />
        <Field
          label="パスワード（8文字以上）"
          value={password}
          onChange={setPassword}
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Field
          label="パスワード（確認）"
          value={password2}
          onChange={setPassword2}
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        {error && <p className="text-[13px] font-medium text-m3-error">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="m3-ripple-host w-full rounded-full bg-m3-primary py-3.5 text-[15px] font-semibold text-m3-onPrimary shadow-md disabled:opacity-50"
        >
          {busy ? '登録中…' : '登録する'}
        </button>
      </form>
    </AuthShell>
  );
}
