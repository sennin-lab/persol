export const fmtDate = (sec: number | null | undefined): string =>
  sec == null ? '無期限' : new Date(sec * 1000).toLocaleDateString('ja-JP');
