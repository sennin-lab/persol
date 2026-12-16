/** QRの読み取り内容から、カードの認証トークン（PSQ1.で始まる）を取り出す。対象外なら null */
export function parseCardQr(raw: string): string | null {
  const text = raw.trim();
  return text.startsWith('PSQ1.') && text.split('.').length === 3 ? text : null;
}
