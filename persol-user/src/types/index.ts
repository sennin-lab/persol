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
  /** NULL のときは「利用者のすべてのカード」（card:message の受け取り） */
  cardId: string | null;
  appName: string;
  developer: string | null;
  scope: string;
  createdAt: number;
}

/** カードの認証コード（認証許可証用の6桁。periodSeconds ごとに変わる） */
export interface PassCode {
  code: string;
  expiresAt: number;
  periodSeconds: number;
}

/** 受信箱のメッセージ（連携アプリ・管理者からカード宛てに届いたもの） */
export interface Message {
  id: string;
  cardId: string;
  /** 送り手の種類：連携アプリ（app）／管理者（admin） */
  senderType: 'app' | 'admin';
  /** 送り手の表示名（送信時点の値） */
  senderName: string;
  kind: 'text' | 'auth_code';
  /** 本文の形式。html は無害化済み（表示は sandbox 付きの iframe で行う） */
  format: 'text' | 'html';
  title: string;
  body: string;
  /** 認証コード（kind が auth_code で、有効期限内のときだけ入る） */
  code: string | null;
  expiresAt: number | null;
  createdAt: number;
  readAt: number | null;
  expired: boolean;
}
