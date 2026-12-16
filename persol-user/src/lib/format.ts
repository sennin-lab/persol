import type { TemplateDesign } from '../types';

export const fmtDate = (sec: number | null | undefined): string =>
  sec == null ? '無期限' : new Date(sec * 1000).toLocaleDateString('ja-JP');

export function cardSubtitle(card: { design: TemplateDesign; expiresAt: number | null }): string {
  return `${card.design.company ?? ''}・有効期限 ${card.expiresAt == null ? '指定なし' : fmtDate(card.expiresAt)}`;
}
