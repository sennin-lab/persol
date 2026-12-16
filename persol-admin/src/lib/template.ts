import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import type { TemplateDesign } from './types';

const qrCache = new Map<string, string>();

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
const escapeHtml = (v: string): string => v.replace(/[&<>"']/g, (c) => ESC[c]);

const fmt = (sec: number): string => new Date(sec * 1000).toLocaleDateString('ja-JP');

/** プレビュー用のサンプル値（実際の発行値と同じ項目名） */
export const SAMPLE_VALUES = {
  id: 'PREVIEW-0001',
  qr: 'PSQ1.preview.preview',
  exp: '2027/12/31',
  issueDate: fmt(Math.floor(Date.now() / 1000)),
};

/** テンプレートの {{項目}} を値で置き換える（値はエスケープ。qr だけはSVG） */
export function fillTemplate(html: string, values: Record<string, string>): string {
  return html.replace(/\{\{\s*(\w+)\s*\}\}/g, (_m, key: string) => {
    if (key === 'qr') return qrSvg(values.qr ?? '');
    return escapeHtml(values[key] ?? '');
  });
}

/** 表面・裏面の文書（sandbox の iframe 用）。スクリプトは含まない */
export function buildFaceDoc(design: TemplateDesign, face: 'front' | 'back', extra?: Record<string, string>): string {
  const { html, ...texts } = design;
  const values: Record<string, string> = { ...texts, ...SAMPLE_VALUES, ...extra };
  const hidden = face === 'front' ? '[data-face="back"]' : '[data-face="front"]';
  return (
    '<!doctype html><html lang="ja"><head><meta charset="utf-8">' +
    `<style>html,body{margin:0;padding:0;width:91mm;height:55mm;overflow:hidden;background:transparent}${hidden}{display:none!important}</style>` +
    `</head><body>${fillTemplate(html, values)}</body></html>`
  );
}
