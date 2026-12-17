/**
 * 登録コード（カードを登録するための認証コード）の扱い。
 * 管理者が発行すると、コードや登録URLが外部アプリ（メールなど）で届く。
 */

/**
 * 入力から登録コードを取り出す。
 * 「CLM-XXXX-XXXX-XXXX-XXXX」、ハイフンや大文字小文字の揺れ、登録URL（…?code=…）のどれでも受け付ける。
 * 形式が合わなければ null。
 */
export function extractClaimCode(raw: string): string | null {
  const text = raw.trim();
  // 登録URLを貼り付けた場合は、code= の値だけを使う
  const m = /[?&]code=([^&#\s]+)/.exec(text);
  let candidate = text;
  if (m) {
    try {
      candidate = decodeURIComponent(m[1]);
    } catch {
      return null;
    }
  }
  const s = candidate.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = s.length === 19 && s.startsWith('CLM') ? s.slice(3) : s;
  return body.length === 16 ? body : null;
}

// ログイン前に開いた登録URLのコードを、ログイン後まで覚えておく（タブを閉じると消える）
const PENDING_KEY = 'persol.pendingClaim';

export const savePendingClaim = (code: string): void => sessionStorage.setItem(PENDING_KEY, code);
export const getPendingClaim = (): string | null => sessionStorage.getItem(PENDING_KEY);
export const clearPendingClaim = (): void => sessionStorage.removeItem(PENDING_KEY);
