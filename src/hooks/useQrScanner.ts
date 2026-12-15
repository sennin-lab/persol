import { useEffect, useRef, useState } from 'react';
import {
  BarcodeFormat,
  BinaryBitmap,
  DecodeHintType,
  HybridBinarizer,
  QRCodeReader,
  RGBLuminanceSource,
} from '@zxing/library';
import { notify } from '../lib/snackbar';

// 解析に使う映像の最大サイズ（px）と読み取り間隔（ms）
const MAX_SIDE = 1280;
const SCAN_INTERVAL_MS = 120;
// 枠の範囲（映像の中央）。枠より少し広めに取る
const CENTER_RATIO = 0.9;

/** カメラを開く。機種・ブラウザによって通らない条件があるため、段階的に緩める */
async function openCamera(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('UNSUPPORTED');
  }
  const attempts: MediaStreamConstraints[] = [
    { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false },
    { video: { facingMode: 'environment' }, audio: false },
    { video: true, audio: false },
  ];
  let lastError: unknown = null;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (e) {
      lastError = e;
      // 許可されていない場合は、何度試しても同じなので打ち切る
      if (e instanceof DOMException && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) break;
    }
  }
  throw lastError;
}

/** カメラの失敗理由を利用者向けの文章にする */
function describeCameraError(e: unknown): string {
  if (e instanceof Error && e.message === 'UNSUPPORTED') {
    return 'このページではカメラを使えません（HTTPS接続が必要です）';
  }
  const name = e instanceof DOMException ? e.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'カメラの使用が許可されていません。ブラウザの設定で許可してください';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'カメラが見つかりません';
    case 'NotReadableError':
      return 'カメラが他のアプリで使用中です。アプリを閉じてから再度お試しください';
    default:
      return `カメラを起動できません（${name || '不明なエラー'}）`;
  }
}

/**
 * カメラでQRを連続読取する（ZXing の QRCodeReader を直接使用）。
 * onRaw が true を返したら読取を終了する。
 * カメラの失敗（error）と、読み取りの成否は別々に扱う。
 */
export function useQrScanner(enabled: boolean, onRaw: (raw: string) => boolean) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onRawRef = useRef(onRaw);

  useEffect(() => {
    onRawRef.current = onRaw;
  }, [onRaw]);

  useEffect(() => {
    if (!enabled) return;

    let stopped = false;
    let raf = 0;
    let lastScan = 0;
    let stream: MediaStream | null = null;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const hints = new Map<DecodeHintType, unknown>();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    const reader = new QRCodeReader();

    // 映像の一部を切り出して、グレースケールにして読む
    const decodeRegion = (
      video: HTMLVideoElement,
      sx: number,
      sy: number,
      sw: number,
      sh: number,
    ): string | null => {
      if (!ctx) return null;
      const scale = Math.min(1, MAX_SIDE / Math.max(sw, sh));
      const w = Math.max(1, Math.round(sw * scale));
      const h = Math.max(1, Math.round(sh * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);

      const { data } = ctx.getImageData(0, 0, w, h);
      const gray = new Uint8ClampedArray(w * h);
      for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
        gray[i] = (data[p] * 299 + data[p + 1] * 587 + data[p + 2] * 114) / 1000;
      }

      try {
        const bitmap = new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(gray, w, h)));
        return reader.decode(bitmap, hints).getText();
      } catch {
        // 見つからなかった場合は例外になるので、null として次のフレームへ
        return null;
      }
    };

    const decodeFrame = (video: HTMLVideoElement): string | null => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const side = Math.min(vw, vh) * CENTER_RATIO;
      // 枠の中央を優先し、見つからなければ映像全体から探す
      return (
        decodeRegion(video, (vw - side) / 2, (vh - side) / 2, side, side) ??
        decodeRegion(video, 0, 0, vw, vh)
      );
    };

    const tick = (now: number) => {
      if (stopped) return;
      if (now - lastScan >= SCAN_INTERVAL_MS) {
        lastScan = now;
        const video = videoRef.current;
        if (video && video.readyState >= 2 && video.videoWidth > 0) {
          const raw = decodeFrame(video);
          if (raw && onRawRef.current(raw)) return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const start = async () => {
      let media: MediaStream;
      try {
        media = await openCamera();
      } catch (e) {
        const message = describeCameraError(e);
        setError(message);
        notify(message, 'err');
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
        /* 再生の失敗は映像が出ないだけなので続行 */
      }
      if (stopped) return;

      setError(null);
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

  return { videoRef, running, error };
}
