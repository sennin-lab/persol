import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

const ON_TRACK = [11, 87, 208]; // #0B57D0（オン）
const OFF_TRACK = [225, 231, 240]; // #E1E7F0（オフ）
const OFF_BORDER = [116, 119, 117]; // #747775
const OFF_THUMB = [116, 119, 117];
const WHITE = [255, 255, 255];

const THUMB_TRAVEL = 20;
const SWIPE_MIN = 10;

/** 2色の間を、進み具合（0〜1）で混ぜる */
function mix(from: number[], to: number[], t: number): string {
  const c = from.map((v, i) => Math.round(v + (to[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

/** タップ・左右スワイプで切替。スライド中は丸が膨らみ、色がオン/オフの間で変化する */
export function Switch({ checked, onChange, label }: SwitchProps) {
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [dx, setDx] = useState(0);

  const base = checked ? THUMB_TRAVEL : 0;
  const thumbX = dragging ? Math.min(THUMB_TRAVEL, Math.max(0, base + dx)) : base;
  // 0 = オフ、1 = オン。スライド中は丸の位置から進み具合を求める
  const progress = dragging ? thumbX / THUMB_TRAVEL : checked ? 1 : 0;

  const trackColor = mix(OFF_TRACK, ON_TRACK, progress);
  const borderColor = mix(OFF_BORDER, ON_TRACK, progress);
  const thumbColor = mix(OFF_THUMB, WHITE, progress);
  const thumbScale = dragging ? 1.18 : 1;

  const handleDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    startX.current = e.clientX;
    swiped.current = false;
    setDragging(true);
    setDx(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (startX.current === null) return;
    setDx(e.clientX - startX.current);
  };

  const handleUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (startX.current === null) return;
    const delta = e.clientX - startX.current;
    startX.current = null;
    setDragging(false);
    setDx(0);

    if (Math.abs(delta) >= SWIPE_MIN) {
      swiped.current = true;
      const next = base + delta >= THUMB_TRAVEL / 2;
      if (next !== checked) onChange(next);
    }
  };

  const handleClick = () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    onChange(!checked);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={() => {
        startX.current = null;
        setDragging(false);
        setDx(0);
      }}
      onClick={handleClick}
      className="switch-track relative shrink-0 w-[52px] h-[32px] rounded-full border-2 touch-pan-y"
      style={{
        backgroundColor: trackColor,
        borderColor,
        transition: dragging ? 'none' : 'background-color 0.25s, border-color 0.25s',
      }}
    >
      <span
        className="switch-thumb absolute top-[4px] left-[4px] w-5 h-5 rounded-full"
        style={{
          backgroundColor: thumbColor,
          transform: `translateX(${thumbX}px) scale(${thumbScale})`,
          transition: dragging ? 'none' : 'transform 0.32s cubic-bezier(0.34, 1.4, 0.64, 1)',
        }}
      />
    </button>
  );
}
