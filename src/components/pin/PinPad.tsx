import { useEffect } from 'react';
import { PIN_LENGTH } from '../../constants/app';
import { useFeedback } from '../../hooks/useFeedback';

interface PinPadProps {
  value: string;
  onChange: (next: string) => void;
  error?: string;
  shakeKey?: number;
  disabled?: boolean;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'] as const;

/** 入力値は親が持つ（完了判定や次の段階への遷移を親が決める） */
export function PinPad({ value, onChange, error, shakeKey = 0, disabled = false }: PinPadProps) {
  const feedback = useFeedback();

  const press = (key: string) => {
    if (disabled) return;
    if (key === 'clear') {
      if (value) {
        feedback('tap');
        onChange('');
      }
      return;
    }
    if (key === 'back') {
      feedback('tap');
      onChange(value.slice(0, -1));
      return;
    }
    if (value.length >= PIN_LENGTH) return;
    feedback('key');
    onChange(value + key);
  };

  // 物理キーボード対応
  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        press(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        press('back');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        press('clear');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // press は毎回の描画で作り直されるため、値に依存させる
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, disabled]);

  const activeIndex = Math.min(value.length, PIN_LENGTH - 1);

  return (
    <>
      {/* shakeKey を key にして、エラー時に毎回シェイクを再生する */}
      <div
        key={shakeKey}
        className={`flex justify-center gap-3.5 py-1 ${shakeKey > 0 ? 'm3-shake' : ''}`}
      >
        {Array.from({ length: PIN_LENGTH }, (_, i) => {
          const filled = i < value.length;
          const active = !filled && i === activeIndex;
          const cls = ['m3-pin-slot', filled && 'filled', active && 'active'].filter(Boolean).join(' ');
          return (
            <button
              key={i}
              type="button"
              aria-label={`PIN桁 ${i + 1}`}
              className={cls}
              onClick={() => {
                if (filled) press('back');
              }}
            >
              <div className="m3-pin-dot" />
            </button>
          );
        })}
      </div>

      <div className="h-4 text-[12px] font-medium text-m3-error text-center">{error}</div>

      <div className="keypad">
        {KEYS.map((key) => {
          if (key === 'clear') {
            return (
              <button key={key} type="button" className="m3-ripple-host m3-key m3-key-fn" onClick={() => press('clear')}>
                C
              </button>
            );
          }
          if (key === 'back') {
            return (
              <button key={key} type="button" className="m3-ripple-host m3-key m3-key-fn" onClick={() => press('back')}>
                <i className="fa-solid fa-delete-left text-lg" />
              </button>
            );
          }
          return (
            <button key={key} type="button" className="m3-ripple-host m3-key" onClick={() => press(key)}>
              {key}
            </button>
          );
        })}
      </div>
    </>
  );
}
