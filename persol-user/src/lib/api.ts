/**
 * Apps Script プロキシ経由の API クライアント。
 * 秘密鍵は持たない（署名は Apps Script が付与する）。
 */
const PROXY_URL = import.meta.env.VITE_PERSOL_PROXY_URL as string | undefined;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    public readonly data: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

interface ProxyResponse<T> {
  status: number;
  body: T & { error?: string };
}

const TOKEN_KEY = 'persol.token';
export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string): void => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

// 通信中の件数（画面の「サーバーに問い合わせ中」表示に使う）
let pending = 0;
const activityListeners = new Set<(pending: number) => void>();
export function subscribeActivity(listener: (pending: number) => void): () => void {
  activityListeners.add(listener);
  return () => {
    activityListeners.delete(listener);
  };
}
const bumpActivity = (delta: number) => {
  pending = Math.max(0, pending + delta);
  activityListeners.forEach((l) => l(pending));
};

export interface ApiOptions {
  /** 外部アプリのアクセストークンで呼ぶとき（ログイン中のトークンの代わりに使う） */
  accessToken?: string;
}

export async function api<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
  options: ApiOptions = {},
): Promise<T> {
  if (!PROXY_URL) throw new ApiError(0, 'proxy_not_configured');

  const bearer = options.accessToken ?? getToken() ?? undefined;
  bumpActivity(1);
  let res: Response;
  try {
    res = await fetch(PROXY_URL, {
      method: 'POST',
      // text/plain にすると CORS のプリフライトが起きない
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ method, path, body, token: bearer }),
    });
  } catch {
    throw new ApiError(0, 'network_error');
  } finally {
    bumpActivity(-1);
  }

  let data: ProxyResponse<T>;
  try {
    data = (await res.json()) as ProxyResponse<T>;
  } catch {
    throw new ApiError(0, 'bad_proxy_response');
  }

  if (data.status >= 200 && data.status < 300) return data.body as T;
  // ログイン中のトークンが無効になった時だけ、ログイン情報を消す
  if (data.status === 401 && !options.accessToken) clearToken();
  const payload = (data.body ?? {}) as Record<string, unknown>;
  throw new ApiError(data.status, String(payload.error ?? 'request_failed'), payload);
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'IDまたはパスワードが違います',
  invalid_auth_key: '認証キーが無効です（期限切れ・使用済み・無効化の可能性）',
  user_id_taken: 'そのユーザーIDは既に使われています',
  user_not_found: 'ユーザーが見つかりません',
  unauthorized: 'ログインが必要です（再ログインしてください）',
  not_found: '対象が見つかりません',
  card_not_found: 'カードが見つかりません',
  card_not_owned: 'このカードは別のアカウントに登録されています。この端末には登録できません',
  invalid_redirect_uri: '連携先の戻り先が、この連携アプリに登録されていません',
  invalid_scope: '要求された権限は許可されていません',
  invalid_code_challenge: 'セキュリティ情報（PKCE）が正しくありません',
  invalid_client: 'この連携アプリは無効、または登録されていません',
  invalid_claim_code: '登録コードが正しくありません（コードや登録URLを確認してください）',
  claim_expired: '登録コードの有効期限が切れています。管理者に新しいコードを発行してもらってください',
  pin_required: '本人確認（PIN）が必要です',
  invalid_auth_token: '本人確認の結果が無効です。PINの入力からやり直してください',
  auth_token_used: '本人確認の結果は既に使われています。PINの入力からやり直してください',
  card_not_in_wallet: 'このカードはウォレットに登録されていません。登録コードで登録し直してください',
  card_not_usable: 'このカードは現在利用できません',
  invalid_current_pin: '現在のPINが違います',
  invalid_current_password: '現在のパスワードが違います',
  pin_not_set: 'PINが未設定です。先にPINを設定してください',
  card_paused: 'このカードは一時停止中です（カード情報から再開できます）',
  card_suspended: 'このカードは管理者により停止されています',
  card_revoked: 'このカードは失効しています',
  card_expired: 'このカードは期限切れです',
  bad_signature: '署名が一致しません（API_SECRET の設定を確認してください）',
  replayed_nonce: '重複したリクエストです。もう一度お試しください',
  timestamp_out_of_window: '端末の時刻がずれています',
  network_error: '通信に失敗しました。接続を確認してください',
  internal_error: 'サーバーでエラーが発生しました',
  proxy_not_configured: 'プロキシの設定が未完了です（VITE_PERSOL_PROXY_URL）',
  card_mismatch: 'このカードへの送信は許可されていません',
  rate_limited: '短時間に送信が多すぎます。しばらく待ってから、もう一度お試しください',
  insufficient_scope: 'この連携アプリには、その操作の権限がありません',
  invalid_title: '件名は1〜60文字で入力してください',
  invalid_body: '本文が長すぎます（テキストは1000文字、HTMLは20000文字まで）',
  invalid_code: '認証コードは英数字4〜10文字で入力してください',
  invalid_expires_in: '有効時間は60〜900秒の範囲で指定してください',
  invalid_kind: 'メッセージの種類が正しくありません',
  invalid_format: 'メッセージの形式が正しくありません',
};

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.code === 'card_locked') {
      return `PINの入力を誤りすぎたため、一時的にロックされています（${lockUntilText(e.data.lockedUntil)}まで）`;
    }
    if (e.code === 'invalid_pin') {
      return `PINが正しくありません（あと ${String(e.data.remaining ?? 0)} 回で一時ロック）`;
    }
    if (MESSAGES[e.code]) return MESSAGES[e.code];
    if (e.code.startsWith('invalid_')) return `入力内容が正しくありません（${e.code}）`;
    return `エラー: ${e.code}`;
  }
  return '予期しないエラーが発生しました';
}

export function lockUntilText(sec: unknown): string {
  if (typeof sec !== 'number') return 'しばらく';
  return new Date(sec * 1000).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
}
