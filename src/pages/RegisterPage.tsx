import { useEffect, useRef, useState } from 'react';
import { ScanStep } from '../components/register/ScanStep';
import { PinSetupStep } from '../components/register/PinSetupStep';
import { useFeedback } from '../hooks/useFeedback';
import { parseAccessPass } from '../lib/passParser';
import { notify } from '../lib/snackbar';
import { useAppStore } from '../store/AppContext';
import type { AccessPass } from '../types';

type RegisterStep = 'scan' | 'pin';

function StepChips({ step }: { step: RegisterStep }) {
  const chip = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition ${
      active ? 'bg-m3-primary text-m3-onPrimary' : 'bg-m3-surfaceContainer text-m3-onSurfaceVariant'
    }`;
  return (
    <div className="flex items-center justify-center gap-2">
      <span className={chip(step === 'scan')}>
        <i className="fa-solid fa-qrcode" />
        1. QR読取
      </span>
      <span className="w-4 h-[1.5px] bg-m3-outlineVariant" />
      <span className={chip(step === 'pin')}>
        <i className="fa-solid fa-key" />
        2. PIN設定
      </span>
    </div>
  );
}

export function RegisterPage() {
  const { state } = useAppStore();
  const feedback = useFeedback();
  const [step, setStep] = useState<RegisterStep>('scan');
  const [pass, setPass] = useState<AccessPass | null>(null);
  const lastRejected = useRef<string | null>(null);

  // 読取完了の演出を見せてから PIN 設定へ
  useEffect(() => {
    if (!pass) return;
    const timer = window.setTimeout(() => setStep('pin'), 520);
    return () => window.clearTimeout(timer);
  }, [pass]);

  // カメラ・サンプルQR共通の受け口。受理したら true を返す
  const handleRaw = (raw: string): boolean => {
    if (pass) return false;

    const parsed = parseAccessPass(raw);
    if (!parsed) {
      if (lastRejected.current !== raw) {
        lastRejected.current = raw;
        feedback('err');
        notify('対応していないQRコードです', 'err');
      }
      return false;
    }

    if (state.cards.some((c) => c.id === parsed.id)) {
      if (lastRejected.current !== raw) {
        lastRejected.current = raw;
        feedback('err');
        notify('このカードは登録済みです', 'err');
      }
      return false;
    }

    lastRejected.current = null;
    feedback('scan');
    setPass(parsed);
    return true;
  };

  const reset = () => {
    setPass(null);
    setStep('scan');
    lastRejected.current = null;
  };

  return (
    <div className="flex flex-col gap-3 flex-1">
      <StepChips step={step} />
      {step === 'scan' ? (
        <ScanStep scanning={pass === null} done={pass !== null} onRaw={handleRaw} />
      ) : (
        pass && <PinSetupStep pass={pass} onBack={reset} />
      )}
    </div>
  );
}
