import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from '../constants/app';
import type { PassCard, Settings } from '../types';

const CARDS_STORAGE_KEY = 'persol.cards';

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

export function loadCards(): PassCard[] {
  try {
    const raw = localStorage.getItem(CARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<PassCard>[];
    return parsed
      .filter((c) => typeof c.key === 'string' && typeof c.id === 'string' && typeof c.pin === 'string')
      .map((c) => ({
        flipped: false,
        locked: false,
        failedAttempts: 0,
        suspended: false,
        ...c,
      }) as PassCard);
  } catch {
    return [];
  }
}

export function saveCards(cards: PassCard[]): void {
  try {
    localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards));
  } catch {
    /* 保存できない環境は無視 */
  }
}

const ONBOARDED_KEY = 'persol.onboarded';

export function isOnboarded(): boolean {
  try {
    if (localStorage.getItem(ONBOARDED_KEY) === 'true') return true;
  } catch {
    /* 読めない環境は未導入扱い */
  }
  // 以前から使っていた端末（カードがある）は、導入画面を飛ばす
  return loadCards().length > 0;
}

export function setOnboarded(): void {
  try {
    localStorage.setItem(ONBOARDED_KEY, 'true');
  } catch {
    /* 保存できない環境は無視 */
  }
}
