/**
 * Apps Script プロキシ経由の API クライアント。
 * 秘密鍵は持たない（署名は Apps Script が付与）。
 */
const PROXY_URL = import.meta.env.VITE_PERSOL_PROXY_URL;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
  ) {
    super(code);
  }
}

interface ProxyResponse<T> {
  status: number;
  body: T & { error?: string };
}

export async function api<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(PROXY_URL, {
      method: 'POST',
      // text/plain にすると CORS プリフライトが発生しない
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ method, path, body, token: token ?? undefined }),
    });
  } catch {
    throw new ApiError(0, 'network_error');
  }

  let data: ProxyResponse<T>;
  try {
    data = (await res.json()) as ProxyResponse<T>;
  } catch {
    throw new ApiError(0, 'bad_proxy_response');
  }

  if (data.status >= 200 && data.status < 300) return data.body as T;
  if (data.status === 401) clearToken();
  throw new ApiError(data.status, data.body?.error ?? 'request_failed');
}

export const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'IDまたはパスワードが違います',
  invalid_auth_key: '認証キーが無効です（期限切れ・使用済み・無効化の可能性）',
  user_id_taken: 'そのユーザーIDは既に使われています',
  user_not_found: 'ユーザーが見つかりません',
  template_not_found: 'テンプレートが見つかりません',
  not_found: '対象が見つかりません',
  unauthorized: 'ログインが必要です（再ログインしてください）',
  bad_signature: '署名が一致しません（API_SECRET の設定を確認してください）',
  replayed_nonce: '重複したリクエストです。もう一度お試しください',
  timestamp_out_of_window: '端末の時刻がずれています',
  network_error: '通信に失敗しました。接続を確認してください',
  internal_error: 'サーバーでエラーが発生しました',
  proxy_not_configured: 'プロキシの設定が未完了です',
  invalid_redirect_uri: '戻り先の形式が正しくありません（https:// で始まるURLを、1行に1つ入力してください。localhost の http は可）',
  card_not_found: '送信先のカードが見つかりません',
  rate_limited: '短時間に送信が多すぎます。しばらく待ってから、もう一度お試しください',
  invalid_title: '件名は1〜60文字で入力してください',
  invalid_body: '本文が長すぎます（テキストは1000文字、HTMLは20000文字まで）',
  invalid_code: '認証コードは英数字4〜10文字で入力してください',
  invalid_expires_in: '有効時間は60〜900秒の範囲で指定してください',
  invalid_kind: 'メッセージの種類が正しくありません',
  invalid_format: 'メッセージの形式が正しくありません',
};

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (ERROR_MESSAGES[e.code]) return ERROR_MESSAGES[e.code];
    if (e.code.startsWith('invalid_')) return `入力内容が正しくありません（${e.code}）`;
    return `エラー: ${e.code}`;
  }
  return '予期しないエラーが発生しました';
}

const TOKEN_KEY = 'persol-admin.token';
export const getToken = (): string | null => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (t: string): void => sessionStorage.setItem(TOKEN_KEY, t);
export const clearToken = (): void => sessionStorage.removeItem(TOKEN_KEY);
