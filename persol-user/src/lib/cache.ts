/**
 * 端末に保存する簡易キャッシュ（期限つき）。
 * 期限内なら保存済みの値を返し、サーバーには問い合わせない。
 */
const PREFIX = 'persol.cache.';

interface Entry<T> {
  at: number;
  value: T;
}

export async function cachedFetch<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
  options: { force?: boolean } = {},
): Promise<T> {
  const storageKey = PREFIX + key;
  if (!options.force) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const entry = JSON.parse(raw) as Entry<T>;
        if (Date.now() - entry.at < ttlMs) return entry.value;
      }
    } catch {
      /* 壊れていたら取り直す */
    }
  }
  const value = await fetcher();
  try {
    localStorage.setItem(storageKey, JSON.stringify({ at: Date.now(), value } satisfies Entry<T>));
  } catch {
    /* 保存できない環境では保存しない */
  }
  return value;
}

export function invalidateCache(key: string): void {
  localStorage.removeItem(PREFIX + key);
}

/** ログアウト時に、保存したデータをすべて消す */
export function clearAllCaches(): void {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) localStorage.removeItem(k);
  }
}
