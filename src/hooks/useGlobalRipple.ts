import { useEffect } from 'react';
import { spawnRipple } from '../lib/ripple';

/** .m3-ripple-host を持つ要素すべてに、押下時の波紋を付ける */
export function useGlobalRipple(): void {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const host = target?.closest<HTMLElement>('.m3-ripple-host');
      if (host) spawnRipple(host, e.clientX, e.clientY);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
}
