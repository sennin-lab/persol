import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useQrScanner } from '../../hooks/useQrScanner';

interface ScanStepProps {
  scanning: boolean;
  done: boolean;
  onRaw: (raw: string) => boolean;
}

// この距離以上スワイプしたら通常サイズに戻す（どの方向でも可）
const COLLAPSE_SWIPE_PX = 60;
// ドラッグ直後に発生するクリックを無視する時間（ms）
const CLICK_GUARD_MS = 350;

export function ScanStep({ scanning, done, onRaw }: ScanStepProps) {
  // 同じ要素を拡大するので、カメラのストリームは切れない
  const { videoRef, running, error, videoInfo } = useQrScanner(scanning, onRaw);
  const [expanded, setExpanded] = useState(false);
  const finderRef = useRef<HTMLDivElement>(null);
  const firstRect = useRef<DOMRect | null>(null);
  const dragStart = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const lastDragEnd = useRef(0);

  const changeSize = (next: boolean) => {
    firstRect.current = finderRef.current?.getBoundingClientRect() ?? null;
    setExpanded(next);
  };

  // FLIP：変更前の位置・サイズから現在の位置へ変形アニメーションする
  useLayoutEffect(() => {
    const el = finderRef.current;
    const first = firstRect.current;
    firstRect.current = null;
    if (!el || !first) return;

    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const sx = first.width / last.width;
    const sy = first.height / last.height;

    el.style.transition = 'none';
    el.style.transformOrigin = 'top left';
    el.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    void el.offsetWidth;
    el.style.transition = 'transform 0.42s var(--m3-motion-emphasized)';
    el.style.transform = 'none';
  }, [expanded]);

  // Escape で縮小
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') changeSize(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  // 拡大中はどこでスワイプしても、一定以上動かせば通常サイズに戻る
  const handleDragDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!expanded || (e.target as HTMLElement).closest('button')) return;
    dragStart.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    if (finderRef.current) finderRef.current.style.transition = 'none';
  };

  const handleDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragStart.current;
    const el = finderRef.current;
    if (!d || !el) return;
    d.dx = e.clientX - d.x;
    d.dy = e.clientY - d.y;
    // 下方向だけ指に合わせて動かす（視覚的な手応え）
    el.style.transform = d.dy > 0 ? `translateY(${d.dy}px)` : 'none';
  };

  const handleDragEnd = () => {
    const d = dragStart.current;
    const el = finderRef.current;
    dragStart.current = null;
    if (!d || !el) return;

    const distance = Math.hypot(d.dx, d.dy);
    if (distance > 8) lastDragEnd.current = Date.now();
    if (distance >= COLLAPSE_SWIPE_PX) {
      changeSize(false);
      return;
    }
    // 閾値に届かなければ元の位置に戻す
    el.style.transition = 'transform 0.3s var(--m3-motion-standard)';
    el.style.transform = 'none';
  };

  return (
    <div className="space-y-4">
      <div
        ref={finderRef}
        className={`finder ${expanded ? 'expanded' : 'cursor-zoom-in'}`}
        onClick={() => {
          // ドラッグ直後のクリックで再度拡大しないようにする
          if (Date.now() - lastDragEnd.current < CLICK_GUARD_MS) return;
          if (!expanded) changeSize(true);
        }}
        onPointerDown={handleDragDown}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
        role="button"
        aria-label="QRコード読取を拡大"
      >
        <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted autoPlay />

        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80">
            <i className={`fa-solid ${error ? 'fa-video-slash' : 'fa-camera'} text-5xl`} />
            <span className="px-6 text-center text-[13px]">{error ?? 'カメラを起動しています…'}</span>
          </div>
        )}

        {/* 正方形の枠は常に中央に固定（拡大しても大きさは変わらない） */}
        <div className="scan-frame">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-[3.5px] border-l-[3.5px] border-m3-primaryContainer rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-[3.5px] border-r-[3.5px] border-m3-primaryContainer rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[3.5px] border-l-[3.5px] border-m3-primaryContainer rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3.5px] border-r-[3.5px] border-m3-primaryContainer rounded-br-xl" />
        </div>

        {done && (
          <div className="absolute inset-0 bg-m3-success/95 flex flex-col items-center justify-center text-white m3-view-enter">
            <i className="fa-solid fa-circle-check text-6xl mb-2" />
            <span className="text-base font-semibold">読取完了</span>
          </div>
        )}

        {expanded ? (
          <>
            <button
              type="button"
              aria-label="拡大を閉じる"
              onClick={(e) => {
                e.stopPropagation();
                changeSize(false);
              }}
              className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-black/50 text-white flex items-center justify-center"
            >
              <i className="fa-solid fa-xmark" />
            </button>
            <div className="absolute top-2 left-0 right-0 flex justify-center pointer-events-none">
              <span className="w-10 h-1 rounded-full bg-white/60" />
            </div>
          </>
        ) : (
          <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center text-xs pointer-events-none">
            <i className="fa-solid fa-expand" />
          </div>
        )}
      </div>

      {running && (
        <p className="text-center text-[11px] text-m3-onSurfaceVariant">
          読み取り中{videoInfo ? `（映像 ${videoInfo}）` : '（映像が届いていません）'}
        </p>
      )}
      <p className="text-center text-[12px] text-m3-onSurfaceVariant">
        カードのQRコードをかざしてください（タップで拡大）
      </p>
    </div>
  );
}
