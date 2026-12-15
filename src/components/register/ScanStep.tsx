import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQrScanner } from '../../hooks/useQrScanner';

interface ScanStepProps {
  scanning: boolean;
  done: boolean;
  onRaw: (raw: string) => boolean;
}

export function ScanStep({ scanning, done, onRaw }: ScanStepProps) {
  // 同じ要素を拡大するので、カメラのストリームは切れない
  const { videoRef, running, failed } = useQrScanner(scanning, onRaw);
  const [expanded, setExpanded] = useState(false);
  const finderRef = useRef<HTMLDivElement>(null);
  const firstRect = useRef<DOMRect | null>(null);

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

  return (
    <div className="space-y-4">
      <div
        ref={finderRef}
        className={`finder ${expanded ? 'expanded' : 'cursor-zoom-in'}`}
        onClick={() => {
          if (!expanded) changeSize(true);
        }}
        role="button"
        aria-label="QRコード読取を拡大"
      >
        {/* 映像は常に表示。起動前・失敗時はプレースホルダーを重ねる */}
        <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted autoPlay />

        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80">
            <i className={`fa-solid ${failed ? 'fa-video-slash' : 'fa-camera'} text-5xl`} />
            <span className="text-[13px]">{failed ? 'カメラを利用できません' : 'カメラを起動しています…'}</span>
          </div>
        )}

        <div className="absolute inset-6 pointer-events-none">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-[3.5px] border-l-[3.5px] border-m3-primaryContainer rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-[3.5px] border-r-[3.5px] border-m3-primaryContainer rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[3.5px] border-l-[3.5px] border-m3-primaryContainer rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3.5px] border-r-[3.5px] border-m3-primaryContainer rounded-br-xl" />
        </div>

        {running && !done && (
          <div className="absolute left-5 right-5 h-[2.5px] bg-m3-primaryContainer shadow-[0_0_12px_#D3E3FD] m3-scan-beam" />
        )}

        {done && (
          <div className="absolute inset-0 bg-m3-success/95 flex flex-col items-center justify-center text-white m3-view-enter">
            <i className="fa-solid fa-circle-check text-6xl mb-2" />
            <span className="text-base font-semibold">読取完了</span>
          </div>
        )}

        {expanded ? (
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
        ) : (
          <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center text-xs pointer-events-none">
            <i className="fa-solid fa-expand" />
          </div>
        )}
      </div>

      <p className="text-center text-[12px] text-m3-onSurfaceVariant">
        カードのQRコードをかざしてください（タップで拡大）
      </p>
    </div>
  );
}
