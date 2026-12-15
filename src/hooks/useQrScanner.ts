import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import { notify } from '../lib/snackbar';

/**
 * カメラでQRを連続読取する（ZXing / TRY_HARDER）。
 * 画面に表示されたQRやぼやけたQRも読み取れるよう、強めの解析を使う。
 * onRaw が true を返したら読取を終了する。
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
    let accepted = false;
    let stream: MediaStream | null = null;
    let controls: IScannerControls | null = null;

    const hints = new Map<DecodeHintType, unknown>();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    const reader = new BrowserMultiFormatReader(hints);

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
      if (stopped) return;

      setFailed(false);
      setRunning(true);

      try {
        const c = await reader.decodeFromVideoElement(video, (result) => {
          if (accepted || stopped || !result) return;
          if (onRawRef.current(result.getText())) {
            accepted = true;
            controls?.stop();
          }
        });
        if (stopped || accepted) c.stop();
        else controls = c;
      } catch {
        if (!stopped) {
          setFailed(true);
          notify('QRの読み取りを開始できませんでした', 'err');
        }
      }
    };

    void start();

    return () => {
      stopped = true;
      controls?.stop();
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setRunning(false);
    };
  }, [enabled]);

  return { videoRef, running, failed };
}
