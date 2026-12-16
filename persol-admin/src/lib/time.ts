export const fmtDate = (sec: number | null | undefined): string =>
  sec == null ? '無期限' : new Date(sec * 1000).toLocaleString('ja-JP');

/** <input type="date"> の値（YYYY-MM-DD）→ その日の 23:59:59（秒）。空なら null */
export const dateToEpoch = (ymd: string): number | null =>
  ymd ? Math.floor(new Date(`${ymd}T23:59:59`).getTime() / 1000) : null;
