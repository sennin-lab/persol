/** QRの読み取り内容から、カード番号（PSQ2:PASS-…:署名）を確かめて取り出す。対象外なら null */
const CARD_QR = /^PSQ2:(PASS-[A-HJ-KM-NP-Z2-9]{10}):[0-9a-f]{16}$/;

export function parseCardQr(raw: string): string | null {
  const m = CARD_QR.exec(raw.trim());
  return m ? raw.trim() : null;
}
