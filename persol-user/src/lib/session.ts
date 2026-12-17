import { api, clearToken, getToken, setToken } from './api';
import { clearCardCache } from './storage';
import { clearAllCaches } from './cache';

export const isLoggedIn = (): boolean => getToken() !== null;

/** 端末に保存したログイン情報とカード表示を消す（サーバー側のセッションも取り消す） */
export async function logout(): Promise<void> {
  try {
    await api('POST', '/api/auth/logout');
  } catch {
    /* 通信できなくても端末側は消す */
  }
  clearToken();
  clearCardCache();
  clearAllCaches();
}

export function saveSession(token: string): void {
  setToken(token);
}
