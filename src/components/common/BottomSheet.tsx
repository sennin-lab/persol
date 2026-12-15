import { useEffect, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

const CLOSE_MS = 280;
const DRAG_CLOSE_THRESHOLD = 65;

export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [drag, setDrag] = useState<{ startY: number; dy: number } | null>(null);

  // 閉じるとき退場アニメーションを再生してから DOM から外す
  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  if (!mounted) return null;

  const handleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ startY: e.clientY, dy: 0 });
  };

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    setDrag((d) => (d ? { ...d, dy: Math.max(0, e.clientY - d.startY) } : d));
  };

  const handleUp = () => {
    if (drag && drag.dy > DRAG_CLOSE_THRESHOLD) onClose();
    setDrag(null);
  };

  return (
    <div className="sheet-root">
      <div
        className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] ${closing ? 'm3-scrim-exit' : 'm3-scrim-enter'}`}
        onClick={onClose}
      />
      <div className={`relative z-10 w-full ${closing ? 'm3-sheet-exit' : 'm3-sheet-enter'}`}>
        <div
          className="sheet-panel space-y-4"
          style={{
            transform: `translate3d(0, ${drag?.dy ?? 0}px, 0)`,
            transition: drag ? 'none' : 'transform 0.28s cubic-bezier(0.05, 0.7, 0.1, 1)',
          }}
        >
          <div
            className="py-1.5 -mt-0.5 cursor-grab touch-none"
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
          >
            <div className="w-9 h-1 rounded-full bg-m3-outlineVariant mx-auto" />
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-[16px] font-bold tracking-tight text-m3-onSurface">{title}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className="m3-ripple-host w-9 h-9 rounded-full bg-m3-surfaceContainer/70 hover:bg-m3-surfaceContainer flex items-center justify-center text-m3-onSurfaceVariant"
            >
              <i className="fa-solid fa-xmark text-sm" />
            </button>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
