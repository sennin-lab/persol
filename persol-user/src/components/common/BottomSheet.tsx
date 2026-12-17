import { useEffect, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// 親コンポーネントから閉じられたときの退場時間（ms）
const EXIT_MS = 280;
// 利用者の操作（ドラッグ・背景タップ・×・Escape）で閉じるときの時間（ms）
const DISMISS_MS = 260;
// この距離以上、または速く下へ払ったら閉じる
const DISMISS_DISTANCE_PX = 90;
const DISMISS_VELOCITY = 0.6; // px/ms
// 背景が完全に消える距離
const SCRIM_FADE_PX = 320;
// ボタンのタップとドラッグを区別する距離
const DRAG_START_PX = 6;

interface DragState {
  startY: number;
  dy: number;
  lastY: number;
  lastT: number;
  vy: number;
}

/**
 * 下から出るシート。どこをドラッグしても下へ払えば閉じられる。
 * 閉じるときは、指の位置から滑らかに下へ消える（位置が飛ばない）。
 */
export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const [drag, setDrag] = useState<DragState | null>(null);

  // 親からの開閉（退場は下へ消えるキーフレームで再生）
  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      setDismissing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  // 利用者の操作で閉じる：今の位置から下へ滑らかに消えてから、親に通知する
  const dismiss = () => {
    if (dismissing) return;
    setDrag(null);
    setDismissing(true);
    window.setTimeout(() => {
      onClose();
      setMounted(false);
    }, DISMISS_MS);
  };

  // Escape で閉じる
  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!mounted) return null;

  const handleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dismissing) return;
    setDrag({ startY: e.clientY, dy: 0, lastY: e.clientY, lastT: performance.now(), vy: 0 });
  };

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    // ドラッグと判断したら、指が枠の外へ出ても追跡できるようにする
    if (Math.abs(e.clientY - drag.startY) > DRAG_START_PX) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDrag((d) => {
      if (!d) return d;
      const now = performance.now();
      const dt = Math.max(1, now - d.lastT);
      const instant = (e.clientY - d.lastY) / dt;
      return {
        ...d,
        dy: Math.max(0, e.clientY - d.startY),
        lastY: e.clientY,
        lastT: now,
        vy: d.vy * 0.5 + instant * 0.5,
      };
    });
  };

  const handleUp = () => {
    if (!drag) return;
    const flick = drag.vy > DISMISS_VELOCITY && drag.dy > DRAG_START_PX * 3;
    if (drag.dy > DISMISS_DISTANCE_PX || flick) {
      dismiss();
    } else {
      // 閾値に届かなければ、元の位置へ戻す
      setDrag(null);
    }
  };

  const scrimOpacity = dismissing ? 0 : drag ? Math.max(0, 1 - drag.dy / SCRIM_FADE_PX) : 1;
  const panelTransform = dismissing ? 'translate3d(0, 100%, 0)' : `translate3d(0, ${drag?.dy ?? 0}px, 0)`;
  const panelTransition = drag ? 'none' : `transform ${DISMISS_MS}ms var(--m3-motion-standard)`;

  return createPortal(
    <div className="sheet-root">
      {/* 背景：指の動きに合わせて薄くなる（外側の要素で透明度を制御する） */}
      <div
        className="absolute inset-0"
        style={{ opacity: scrimOpacity, transition: drag ? 'none' : `opacity ${DISMISS_MS}ms` }}
      >
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] ${closing ? 'm3-scrim-exit' : 'm3-scrim-enter'}`}
          onClick={dismiss}
        />
      </div>

      {/* 入場・親からの退場のアニメーションは、この外側の要素が担当する */}
      <div className={`relative z-10 flex w-full justify-center ${closing ? 'm3-sheet-exit' : 'm3-sheet-enter'}`}>
        <div
          className="sheet-panel space-y-4"
          style={{ transform: panelTransform, transition: panelTransition, touchAction: 'none' }}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
        >
          <div className="py-1.5 -mt-0.5 flex justify-center">
            <div className="w-9 h-1 rounded-full bg-m3-outlineVariant" />
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-[16px] font-bold tracking-tight text-m3-onSurface">{title}</span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="閉じる"
              className="m3-ripple-host w-9 h-9 rounded-full bg-m3-surfaceContainer/70 hover:bg-m3-surfaceContainer flex items-center justify-center text-m3-onSurfaceVariant"
            >
              <i className="fa-solid fa-xmark text-sm" />
            </button>
          </div>

          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
