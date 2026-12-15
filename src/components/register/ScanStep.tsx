import { useQrScanner } from '../../hooks/useQrScanner';
import { randomPassPayload } from '../../lib/passParser';
import { PresetQrList } from './PresetQrList';

interface ScanStepProps {
  scanning: boolean;
  done: boolean;
  onRaw: (raw: string) => boolean;
}

export function ScanStep({ scanning, done, onRaw }: ScanStepProps) {
  const { videoRef, running } = useQrScanner(scanning, onRaw);

  return (
    <div className="space-y-4">
      <div className="finder">
        <video
          ref={videoRef}
          className={`absolute inset-0 w-full h-full object-cover ${running ? '' : 'hidden'}`}
          playsInline
          muted
        />

        {!running && (
          <div className="w-36 h-36 bg-white rounded-3xl p-3.5 flex items-center justify-center shadow-md">
            <i className="fa-solid fa-qrcode text-[#1F1F1F] text-[112px]" />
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
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[12px] font-semibold text-m3-onSurfaceVariant">サンプルQR</span>
          {scanning && (
            <button
              type="button"
              onClick={() => onRaw(randomPassPayload())}
              className="m3-ripple-host px-3 py-1 rounded-full text-[12px] font-semibold text-m3-primary hover:bg-m3-primary/10 inline-flex items-center gap-1.5"
            >
              <i className="fa-solid fa-wand-magic-sparkles" />
              ランダム生成
            </button>
          )}
        </div>
        <PresetQrList onPick={(raw) => onRaw(raw)} />
      </div>
    </div>
  );
}
