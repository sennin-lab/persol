import type { Settings } from '../types';

export const PIN_LENGTH = 4;
export const MAX_ATTEMPTS = 3;

// カード実寸 91mm × 55mm を CSS px に換算（96dpi）
export const CARD_W_PX = (91 / 25.4) * 96;
export const CARD_H_PX = (55 / 25.4) * 96;

export const DEFAULT_SETTINGS: Settings = {
  gyro: true,
  sound: true,
  haptic: false,
};

export const SETTINGS_STORAGE_KEY = 'persol.settings';

// アクセス許可証 発行システムの設定と同一内容
export const ACCESS_PASS_DEFAULTS = {
  title: 'アクセス許可証',
  company: 'sennin_sugar',
  issueDate: '2026/12/14',
  overview: '本証は、sennin_sugarが製作するサイトへのアクセスを許可された方に発行する証明書です。',
  rules: '・本証は許可された本人のみ使用できます。\n・第三者への貸与、譲渡は禁止されています。',
  contact: 'MAIL: xianrensugar@gmail.com',
  issuerInfo: 'sorachat運営チーム',
} as const;

// サンプルQR（発行システムのQRデータと同じ形式）
export const PRESET_QR_DATA: string[] = [
  JSON.stringify({ id: 'PASS-101', exp: '2027-03-31' }),
  JSON.stringify({ id: 'PASS-102', exp: '2027-06-30' }),
  JSON.stringify({ id: 'PASS-103' }),
];
