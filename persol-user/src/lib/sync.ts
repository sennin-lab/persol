import { api, getToken } from './api';
import type { Dispatch } from '../middleware/types';
import type { ServerCard } from '../types';

/** サーバーからカード一覧を取り直して、画面の状態に反映する */
export async function syncCards(dispatch: Dispatch): Promise<void> {
  if (!getToken() || !navigator.onLine) return;
  try {
    const r = await api<{ cards: ServerCard[] }>('GET', '/api/cards');
    dispatch({ type: 'cards/sync', cards: r.cards });
  } catch {
    /* 通信できない時は、前回の表示をそのまま使う */
  }
}
