import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import { fmtDate } from './format';
import type { TemplateDesign } from '../types';

const qrCache = new Map<string, string>();

/** QRコードのSVG（テンプレートの {{qr}} に入れる） */
function qrSvg(value: string): string {
  const hit = qrCache.get(value);
  if (hit) return hit;
  const svg = renderToStaticMarkup(
    createElement(QRCodeSVG, { value, size: 200, level: 'M', fgColor: '#172334', bgColor: '#ffffff' }),
  );
  if (qrCache.size > 50) qrCache.clear();
  qrCache.set(value, svg);
  return svg;
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (v: string): string => v.replace(/[&<>"']/g, (c) => ESC[c]);

/** {{項目名}} を値で置き換える。値は必ずエスケープする（qr だけはSVGとして入れる） */
export function fillTemplate(html: string, values: Record<string, string>): string {
  return html.replace(/\{\{\s*(\w+)\s*\}\}/g, (_m, key: string) => {
    if (key === 'qr') return qrSvg(values.qr ?? '');
    return escapeHtml(values[key] ?? '');
  });
}

export interface CardForFace {
  id: string;
  qr: string;
  issuedAt: number;
  expiresAt: number | null;
}

/**
 * カードの表面・裏面を、HTML テンプレートから作る（sandbox の iframe に入れる文書）。
 * テンプレート内の [data-face="front"] / [data-face="back"] で表裏を分ける。
 */
export function buildFaceDoc(design: TemplateDesign, card: CardForFace, face: 'front' | 'back'): string {
  const { html, ...texts } = design;
  const values: Record<string, string> = {
    ...texts,
    id: card.id,
    qr: card.qr,
    exp: card.expiresAt == null ? '指定なし' : fmtDate(card.expiresAt),
    issueDate: fmtDate(card.issuedAt),
  };
  const hidden = face === 'front' ? '[data-face="back"]' : '[data-face="front"]';
  return (
    '<!doctype html><html lang="ja"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    `<style>html,body{margin:0;padding:0;width:91mm;height:55mm;overflow:hidden;background:transparent}${hidden}{display:none!important}</style>` +
    `</head><body>${fillTemplate(html, values)}</body></html>`
  );
}
