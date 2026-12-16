import type { Settings } from '../types';

export const PIN_LENGTH = 4;

// カード実寸 91mm × 55mm を CSS px に換算（96dpi）
export const CARD_W_PX = (91 / 25.4) * 96;
export const CARD_H_PX = (55 / 25.4) * 96;

export const DEFAULT_SETTINGS: Settings = {
  gyro: false,
  sound: false,
  haptic: false,
  hideSwitcher: false,
  beta: false,
  liquidGlass: false,
};

export const SETTINGS_STORAGE_KEY = 'persol.settings';
export const CARDS_CACHE_KEY = 'persol.cards.cache';
export const ONBOARDED_KEY = 'persol.onboarded';
