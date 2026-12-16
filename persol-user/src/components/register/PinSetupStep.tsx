import { useState } from 'react';
import { PinPad } from '../pin/PinPad';
import { PIN_LENGTH } from '../../constants/app';
import { useFeedback } from '../../hooks/useFeedback';
import type { ReactNode } from 'react';

interface PinSetupStepProps {
  /** 上に表示する説明（カードの名前など） */
  summary: ReactNode;
  /** 2回入力が一致したときに呼ばれる。失敗したら例外を投げる */
  onSubmit: (pin: string) => Promise<void>;
  onBack?: () => void;
}

/** PINを2回入力して設定する（登録・初回の本人認証で使う） */
export function PinSetupStep({ summary, onSubmit, onBack }: PinSetupStepProps) {
  const feedback = useFeedback();
  const [stage, setStage] = useState<'first' | 'confirm'>('first');
  const [firstPin, setFirstPin] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const fail = (message: string) => {
    feedback('err');
    setError(message);
    setShakeKey((k) => k + 1);
    setValue('');
  };

  const complete = async (pin: string) => {
    if (stage === 'first') {
      setFirstPin(pin);
      setValue('');
      setStage('confirm');
      return;
    }
    if (pin !== firstPin) {
      setStage('first');
      setFirstPin('');
      fail('PINが一致しません。最初から入力し直してください');
      return;
    }
    setBusy(true);
    try {
      await onSubmit(pin);
      feedback('ok');
    } catch (e) {
      setStage('first');
      setFirstPin('');
      fail(e instanceof Error ? e.message : 'PINを設定できませんでした');
    } finally {
      setBusy(false);
    }
  };

  const handleChange = (next: string) => {
    setError('');
    setValue(next);
    if (next.length === PIN_LENGTH && !busy) {
      window.setTimeout(() => void complete(next), 160);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-[20px] bg-m3-surfaceContainerLow px-4 py-3">
        <div className="min-w-0 flex-1">{summary}</div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="m3-ripple-host shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold text-m3-onSurfaceVariant hover:bg-m3-surfaceContainer"
          >
            やり直し
          </button>
        )}
      </div>
      <div className="text-center text-[16px] font-bold text-m3-onSurface">
        {stage === 'first' ? '4桁のPINを設定' : '確認のため再入力'}
      </div>
      <PinPad value={value} onChange={handleChange} error={error} shakeKey={shakeKey} disabled={busy} />
    </div>
  );
}
