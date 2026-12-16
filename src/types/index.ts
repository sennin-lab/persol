export interface AccessPass {
  id: string;
  qr: string;
  exp: string;
  title: string;
  company: string;
  overview: string;
  rules: string;
  contact: string;
  issuerInfo: string;
  issueDate: string;
}

export interface PassCard extends AccessPass {
  key: string;
  pin: string;
  failedAttempts: number;
  locked: boolean;
  flipped: boolean;
  suspended: boolean;
}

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
