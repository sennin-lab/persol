export interface Settings {
  gyro: boolean;
  sound: boolean;
  haptic: boolean;
  hideSwitcher: boolean;
  beta: boolean;
  liquidGlass: boolean;
}

export type SettingKey = keyof Settings;

export type Feedback = 'tap' | 'key' | 'flip' | 'scan' | 'ok' | 'err';

/** カードのデザイン：HTML テンプレート（html）と、テキスト項目 */
export interface TemplateDesign {
  html: string;
  title?: string;
  company?: string;
  overview?: string;
  rules?: string;
  contact?: string;
  issuerInfo?: string;
}

export type CardStatus = 'active' | 'suspended' | 'revoked';

/** サーバーから届くカード */
export interface ServerCard {
  id: string;
  status: CardStatus;
  issuedAt: number;
  expiresAt: number | null;
  expired: boolean;
  paused: boolean;
  hasPin: boolean;
  failedAttempts: number;
  maxAttempts: number;
  lockedUntil: number | null;
  design: TemplateDesign;
  qr: string;
}

/** 画面で使うカード（サーバーの値 + 表面・裏面の表示状態） */
export interface WalletCard extends ServerCard {
  key: string;
  flipped: boolean;
}

export interface UserProfile {
  userId: string;
  createdAt: number;
  cardCount: number;
  authSuccessCount: number;
}

export interface Consent {
  id: string;
  cardId: string;
  appName: string;
  developer: string | null;
  scopes: string;
  createdAt: number;
}
