import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { notify } from '../lib/snackbar';

interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]>;
}
type BarcodeDetectorCtor = new (options: { formats: string[] }) => BarcodeDetectorLike;

// 画面の正方形の枠（映像の中央）の範囲。枠より少し広めに取る
const CENTER_RATIO = 0.9;
// 解析用に拡大して読む大きさ（px）
const CENTER_TARGET_PX = 720;
const FULL_TARGET_PX = 1080;
// 読み取りの間隔（ms）。端末の負荷を抑える
const SCAN_INTERVAL_MS = 100;

/**
 * カメラでQRを連続読取する。
 * onRaw が true を返したら読取を終了する。
 * ネイティブ BarcodeDetector があれば優先し、なければ jsQR で読む。
 */
export function useQrScanner(enabled: boolean, onRaw: (raw: string) => boolean) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState(false);
  const onRawRef = useRef(onRaw);

  useEffect(() => {
    onRawRef.current = onRaw;
  }, [onRaw]);

  useEffect(() => {
    if (!enabled) return;

    let stopped = false;
    let stream: MediaStream | null = null;
    let raf = 0;
    let lastScan = 0;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
    const detector = Detector ? new Detector({ formats: ['qr_code'] }) : null;

    // 指定範囲を白い余白付きのキャンバスに拡大して、jsQR で読む
    const decodeRegion = (
      video: HTMLVideoElement,
      sx: number,
      sy: number,
      sw: number,
      sh: number,
      targetPx: number,
    ): string | null => {
      if (!ctx) return null;
      const scale = targetPx / Math.max(sw, sh);
      const w = Math.round(sw * scale);
      const h = Math.round(sh * scale);
      const pad = Math.round(Math.min(w, h) * 0.08);

      canvas.width = w + pad * 2;
      canvas.height = h + pad * 2;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(video, sx, sy, sw, sh, pad, pad, w, h);

      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' })?.data ?? null;
    };

    const decodeFrame = (video: HTMLVideoElement): string | null => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const side = Math.min(vw, vh) * CENTER_RATIO;
      // 1) 枠の中央（ユーザーが合わせている範囲）を優先して読む
      const center = decodeRegion(video, (vw - side) / 2, (vh - side) / 2, side, side, CENTER_TARGET_PX);
      if (center) return center;
      // 2) 見つからなければ映像全体から探す
      return decodeRegion(video, 0, 0, vw, vh, FULL_TARGET_PX);
    };

    const tick = async (now: number) => {
      if (stopped) return;
      if (now - lastScan < SCAN_INTERVAL_MS) {
        raf = requestAnimationFrame(tick);
        return;
      }
      lastScan = now;

      const video = videoRef.current;
      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        let raw: string | null = null;
        if (detector) {
          try {
            raw = (await detector.detect(video))[0]?.rawValue ?? null;
          } catch {
            raw = null;
          }
        }
        if (stopped) return;
        if (!raw) raw = decodeFrame(video);
        if (raw && onRawRef.current(raw)) return;
      }
      if (!stopped) raf = requestAnimationFrame(tick);
    };

    const start = async () => {
      let media: MediaStream;
      try {
        media = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
      } catch {
        setFailed(true);
        notify('カメラを利用できません。ブラウザのカメラ許可を確認してください', 'err');
        return;
      }
      if (stopped) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = media;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = media;
      try {
        await video.play();
      } catch {
        /* 再生失敗は無視 */
      }
      setFailed(false);
      setRunning(true);
      raf = requestAnimationFrame(tick);
    };

    void start();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setRunning(false);
    };
  }, [enabled]);

  return { videoRef, running, failed };
}
