import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { api, errorMessage } from '../lib/api';
import { fmtDate } from '../lib/format';
import { logout } from '../lib/session';
import { cachedFetch, invalidateCache } from '../lib/cache';

const ME_TTL_MS = 10 * 60 * 1000;
import { notify } from '../lib/snackbar';
import type { UserProfile } from '../types';

export function AccountPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [next2, setNext2] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    cachedFetch<{ user: UserProfile }>('me', ME_TTL_MS, () => api<{ user: UserProfile }>('GET', '/api/auth/me'))
      .then((r) => setProfile(r.user))
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (next !== next2) {
      setError('新しいパスワードが一致しません');
      return;
    }
    setBusy(true);
    try {
      await api('POST', '/api/auth/password', { currentPassword: current, newPassword: next });
      setCurrent('');
      setNext('');
      setNext2('');
      invalidateCache('me');
      notify('パスワードを変更しました（ほかの端末のログインは取り消しました）', 'ok');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const doLogout = async () => {
    setConfirmLogout(false);
    await logout();
    notify('ログアウトしました');
    navigate('/login', { replace: true });
  };

  return (
    <div className="stagger flex flex-col gap-4">
      <PageHeader title="アカウント" />

      <div className="flex flex-col items-center gap-3 rounded-[28px] bg-m3-surfaceContainerLow p-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-m3-primaryContainer text-3xl font-bold text-m3-onPrimaryContainer">
          {profile?.userId.charAt(0).toUpperCase() ?? '…'}
        </div>
        <div>
          <div className="text-[18px] font-bold text-m3-onSurface">{profile?.userId ?? '読み込み中…'}</div>
          {profile && <div className="text-[12px] text-m3-onSurfaceVariant">登録日 {fmtDate(profile.createdAt)}</div>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[20px] border border-m3-outlineVariant/50 bg-m3-surfaceContainerLowest p-4">
          <div className="text-[11px] text-m3-onSurfaceVariant">カード数</div>
          <div className="mt-1 text-[22px] font-bold text-m3-onSurface">{profile?.cardCount ?? '—'}</div>
        </div>
        <div className="rounded-[20px] border border-m3-outlineVariant/50 bg-m3-surfaceContainerLowest p-4">
          <div className="text-[11px] text-m3-onSurfaceVariant">本人認証の成功回数</div>
          <div className="mt-1 text-[22px] font-bold text-m3-onSurface">{profile?.authSuccessCount ?? '—'}</div>
        </div>
      </div>

      {error && <p className="px-1 text-[13px] font-medium text-m3-error">{error}</p>}

      <div className="px-1 text-[12px] font-semibold text-m3-onSurfaceVariant">パスワードを変更</div>
      <form className="space-y-3 rounded-[24px] bg-m3-surfaceContainerLow p-5" onSubmit={changePassword}>
        <input
          type="password"
          placeholder="現在のパスワード"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          autoComplete="current-password"
          required
          className="w-full rounded-2xl border border-m3-outlineVariant/70 bg-m3-surfaceContainerLowest px-4 py-3 text-[14px] outline-none"
        />
        <input
          type="password"
          placeholder="新しいパスワード（8文字以上）"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
          className="w-full rounded-2xl border border-m3-outlineVariant/70 bg-m3-surfaceContainerLowest px-4 py-3 text-[14px] outline-none"
        />
        <input
          type="password"
          placeholder="新しいパスワード（確認）"
          value={next2}
          onChange={(e) => setNext2(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
          className="w-full rounded-2xl border border-m3-outlineVariant/70 bg-m3-surfaceContainerLowest px-4 py-3 text-[14px] outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="m3-ripple-host w-full rounded-full bg-m3-primary py-3 text-[14px] font-semibold text-m3-onPrimary disabled:opacity-50"
        >
          {busy ? '変更中…' : 'パスワードを変更'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setConfirmLogout(true)}
        className="m3-ripple-host mt-2 w-full rounded-full bg-m3-errorContainer py-3.5 text-[14px] font-semibold text-m3-onErrorContainer"
      >
        <i className="fa-solid fa-right-from-bracket mr-2" />
        ログアウト
      </button>

      <ConfirmDialog
        open={confirmLogout}
        icon="fa-solid fa-right-from-bracket"
        title="ログアウトしますか？"
        confirmLabel="ログアウト"
        danger
        onConfirm={() => void doLogout()}
        onCancel={() => setConfirmLogout(false)}
      >
        この端末のカード表示とログイン情報を消します。
      </ConfirmDialog>
    </div>
  );
}
