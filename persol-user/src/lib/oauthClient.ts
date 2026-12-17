/**
 * 外部連携（OAuth 2.0 認可コード＋PKCE）のデモ開始。
 * 連携アプリの client_id は管理画面で登録したものを VITE_OAUTH_DEMO_CLIENT_ID に入れる。
 */
const DEMO_CLIENT_ID = import.meta.env.VITE_OAUTH_DEMO_CLIENT_ID as string | undefined;
const enc = new TextEncoder();

function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const randomString = (n: number): string => b64url(crypto.getRandomValues(new Uint8Array(n)));

/** 同意画面へ進む。戻ってきた時に照合できるよう、state と verifier を端末に一時保存する */
export async function startDemoOAuth(navigate: (to: string) => void): Promise<string | null> {
  if (!DEMO_CLIENT_ID) return '連携のデモ用アプリが未設定です（VITE_OAUTH_DEMO_CLIENT_ID）';
  const verifier = randomString(48);
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(verifier))));
  const state = randomString(16);
  const redirectUri = `${window.location.origin}/oauth/callback`;
  sessionStorage.setItem('persol.oauth', JSON.stringify({ state, verifier, clientId: DEMO_CLIENT_ID, redirectUri }));
  navigate(
    '/oauth/authorize?' +
      new URLSearchParams({
        client_id: DEMO_CLIENT_ID,
        redirect_uri: redirectUri,
        scope: 'card:read',
        state,
        code_challenge: challenge,
        code_challenge_method: 'S256',
      }).toString(),
  );
  return null;
}
