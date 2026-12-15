import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

const THUMB_TRAVEL = 20;
const SWIPE_MIN = 10;

/** タップで切替、左右スワイプでも ON / OFF できる */
export function Switch({ checked, onChange, label }: SwitchProps) {
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [dx, setDx] = useState(0);

  const base = checked ? THUMB_TRAVEL : 0;
  const thumbX = dragging ? Math.min(THUMB_TRAVEL, Math.max(0, base + dx)) : base;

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
      // スワイプ後のクリックは無視する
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
      className={`relative shrink-0 w-[52px] h-[32px] rounded-full border-2 touch-pan-y transition-colors duration-200 ${
        checked ? 'bg-m3-primary border-m3-primary' : 'bg-m3-surfaceContainerHighest border-m3-outline'
      }`}
    >
      <span
        className={`absolute top-[4px] left-[4px] w-5 h-5 rounded-full ${
          checked ? 'bg-m3-onPrimary' : 'bg-m3-outline'
        }`}
        style={{
          transform: `translateX(${thumbX}px)`,
          transition: dragging ? 'none' : 'transform 0.2s var(--m3-motion-standard)',
        }}
      />
    </button>
  );
}
