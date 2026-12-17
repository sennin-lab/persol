import type { TemplateDesign } from '../types';

export const fmtDate = (sec: number | null | undefined): string =>
  sec == null ? '無期限' : new Date(sec * 1000).toLocaleDateString('ja-JP');

export function cardSubtitle(card: { design: TemplateDesign; expiresAt: number | null }): string {
  return `${card.design.company ?? ''}・有効期限 ${card.expiresAt == null ? '指定なし' : fmtDate(card.expiresAt)}`;
}

/** 受信箱用：日付と時刻（例：12/17 08:40）。時刻が無ければ「—」 */
export const fmtDateTime = (sec: number | null | undefined): string =>
  sec == null
    ? '—'
    : new Date(sec * 1000).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
