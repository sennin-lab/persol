import { CARDS_CACHE_KEY, DEFAULT_SETTINGS, ONBOARDED_KEY, SETTINGS_STORAGE_KEY } from '../constants/app';
import type { ServerCard, Settings } from '../types';

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* 保存できない環境は無視 */
  }
}

/** オフライン表示用：最後に取得できたカード一覧 */
export function loadCardCache(): ServerCard[] {
  try {
    const raw = localStorage.getItem(CARDS_CACHE_KEY);
    return raw ? (JSON.parse(raw) as ServerCard[]) : [];
  } catch {
    return [];
  }
}

export function saveCardCache(cards: ServerCard[]): void {
  try {
    localStorage.setItem(CARDS_CACHE_KEY, JSON.stringify(cards));
  } catch {
    /* 保存できない環境は無視 */
  }
}

export function clearCardCache(): void {
  localStorage.removeItem(CARDS_CACHE_KEY);
}

export const isOnboarded = (): boolean => localStorage.getItem(ONBOARDED_KEY) === 'true';
export const setOnboarded = (): void => localStorage.setItem(ONBOARDED_KEY, 'true');
