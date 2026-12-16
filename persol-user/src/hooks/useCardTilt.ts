import { useEffect, useRef, type RefObject } from 'react';
import { subscribeTilt } from '../lib/gyro';

const MAX_TILT = 24;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * カードの3D傾斜（ポインター・ジャイロ）とタップ検出
 * ばね風のイージングで rotateX / rotateY を RAF で更新する
 */
export function useCardTilt(ref: RefObject<HTMLDivElement>, onTap: () => void): void {
  const onTapRef = useRef(onTap);

  useEffect(() => {
    onTapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let down: { x: number; y: number } | null = null;
    let moved = false;

    const aim = (clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect();
      const nx = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1.15, 1.15);
      const ny = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1.15, 1.15);
      target.y = nx * MAX_TILT;
      target.x = -ny * MAX_TILT;
    };

    const reset = () => {
      down = null;
      target.x = 0;
      target.y = 0;
    };

    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
      moved = false;
      aim(e.clientX, e.clientY);
    };

    const onMove = (e: PointerEvent) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) moved = true;
      if (e.pointerType === 'touch' && !down) return;
      aim(e.clientX, e.clientY);
    };

    const onUp = () => {
      const wasTap = down !== null && !moved;
      reset();
      if (wasTap) onTapRef.current();
    };

    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') reset();
    };

    const unsubscribe = subscribeTilt((x, y) => {
      target.x = x;
      target.y = y;
    });

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', reset);
    el.addEventListener('pointerleave', onLeave);

    let raf = 0;
    const tick = () => {
      current.x += (target.x - current.x) * 0.2;
      current.y += (target.y - current.y) * 0.2;
      el.style.transform = `rotateX(${current.x.toFixed(2)}deg) rotateY(${current.y.toFixed(2)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      unsubscribe();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', reset);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [ref]);
}
