import { PRESET_QR_DATA } from '../../constants/app';
import { cardSubtitle } from '../../lib/format';
import { parseAccessPass } from '../../lib/passParser';

export function PresetQrList({ onPick }: { onPick: (raw: string) => void }) {
  return (
    <div className="rounded-[24px] bg-m3-surfaceContainerLow overflow-hidden divide-y divide-m3-outlineVariant/40">
      {PRESET_QR_DATA.map((raw) => {
        const pass = parseAccessPass(raw);
        if (!pass) return null;
        return (
          <button
            key={raw}
            type="button"
            onClick={() => onPick(raw)}
            className="m3-ripple-host w-full flex items-center justify-between px-4 py-3 hover:bg-m3-surfaceContainer text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-m3-primaryContainer text-m3-onPrimaryContainer flex items-center justify-center text-sm">
                <i className="fa-solid fa-qrcode" />
              </div>
              <div>
                <div className="text-[14px] font-semibold text-m3-onSurface">{pass.id}</div>
                <div className="text-[12px] text-m3-onSurfaceVariant">{cardSubtitle(pass)}</div>
              </div>
            </div>
            <i className="fa-solid fa-chevron-right text-m3-outline text-xs" />
          </button>
        );
      })}
    </div>
  );
}
