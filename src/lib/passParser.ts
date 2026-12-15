import { ACCESS_PASS_DEFAULTS } from '../constants/app';
import type { AccessPass } from '../types';

type PassInput = Partial<AccessPass> & { id: string };

export function makePass(input: PassInput): AccessPass {
  return {
    id: input.id,
    qr: input.qr ?? input.id,
    exp: input.exp ?? '',
    title: input.title ?? ACCESS_PASS_DEFAULTS.title,
    company: input.company ?? ACCESS_PASS_DEFAULTS.company,
    overview: input.overview ?? ACCESS_PASS_DEFAULTS.overview,
    rules: input.rules ?? ACCESS_PASS_DEFAULTS.rules,
    contact: input.contact ?? ACCESS_PASS_DEFAULTS.contact,
    issuerInfo: input.issuerInfo ?? ACCESS_PASS_DEFAULTS.issuerInfo,
    issueDate: input.issueDate ?? ACCESS_PASS_DEFAULTS.issueDate,
  };
}

/** QRの読取内容 → アクセス許可証。不正な内容は null */
export function parseAccessPass(raw: string): AccessPass | null {
  const text = raw.trim();
  if (!text) return null;

  if (!text.startsWith('{')) {
    return makePass({ id: text });
  }

  let data: Partial<AccessPass> & { id?: string };
  try {
    data = JSON.parse(text) as typeof data;
  } catch {
    return null;
  }

  const id = String(data.id ?? data.qr ?? '').trim();
  if (!id) return null;
  return { ...makePass({ ...data, id }), qr: text };
}

/** ランダム生成のQRペイロード */
export function randomPassPayload(): string {
  const digits = String(Math.floor(100 + Math.random() * 900));
  const year = 2027 + Math.floor(Math.random() * 3);
  return JSON.stringify({ id: `PASS-${digits}`, exp: `${year}-03-31` });
}
