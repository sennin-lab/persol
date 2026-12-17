import { api, getToken } from './api';
import { invalidateCache } from './cache';
import type { Dispatch } from '../middleware/types';
import type { ServerCard } from '../types';

/** カード一覧の保存期間（この間はサーバーに問い合わせない） */
export const CARDS_TTL_MS = 10 * 60 * 1000;
const SYNCED_AT_KEY = 'persol.cards.syncedAt';

export function cardsFresh(): boolean {
  const at = Number(localStorage.getItem(SYNCED_AT_KEY) ?? 0);
  return Date.now() - at < CARDS_TTL_MS;
}

/**
 * サーバーからカード一覧を取り直して、画面の状態に反映する。
 * force が false のときは、期限内なら何もしない（保存済みの一覧を使う）。
 * 追加・削除・PIN・認証などの操作の後は、必ず force（既定）で取り直す。
 */
export async function syncCards(dispatch: Dispatch, options: { force?: boolean } = {}): Promise<void> {
  const force = options.force ?? true;
  if (!getToken() || !navigator.onLine) return;
  if (!force && cardsFresh()) return;
  try {
    const r = await api<{ cards: ServerCard[] }>('GET', '/api/cards');
    localStorage.setItem(SYNCED_AT_KEY, String(Date.now()));
    // カード数が変わるので、アカウントの統計も取り直す
    invalidateCache('me');
    dispatch({ type: 'cards/sync', cards: r.cards });
  } catch {
    /* 通信できない時は、保存済みの一覧をそのまま使う */
  }
}
