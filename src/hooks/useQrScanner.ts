import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { notify } from '../lib/snackbar';

interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]>;
}
type BarcodeDetectorCtor = new (options: { formats: string[] }) => BarcodeDetectorLike;

/**
 * カメラでQRを連続読取する。
 * onRaw が true を返したら読取を終了する。ネイティブ BarcodeDetector があれば優先し、なければ jsQR を使う。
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

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
    const detector = Detector ? new Detector({ formats: ['qr_code'] }) : null;

    const decodeWithJsQR = (video: HTMLVideoElement): string | null => {
      if (!ctx) return null;
      const scale = Math.min(1, 1280 / video.videoWidth);
      const w = Math.round(video.videoWidth * scale);
      const h = Math.round(video.videoHeight * scale);
      const pad = Math.round(Math.min(w, h) * 0.06);

      canvas.width = w + pad * 2;
      canvas.height = h + pad * 2;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, pad, pad, w, h);

      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' })?.data ?? null;
    };

    const tick = async () => {
      if (stopped) return;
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
        if (!raw) raw = decodeWithJsQR(video);
        if (raw && onRawRef.current(raw)) return;
      }
      if (!stopped) raf = requestAnimationFrame(() => void tick());
    };

    const start = async () => {
      let media: MediaStream;
      try {
        media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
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
      raf = requestAnimationFrame(() => void tick());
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
